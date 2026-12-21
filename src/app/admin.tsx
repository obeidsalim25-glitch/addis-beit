import { Image } from 'expo-image';
import { type Href, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PressableScale } from '@/components/AnimatedPrimitives';
import { CalendarOutlineIcon, HomeSmallIcon } from '@/components/DetailIcons';
import { NeighborhoodMap } from '@/components/NeighborhoodMap';
import { SafeText as Text } from '@/components/SafeText';
import { SettingsHeader } from '@/components/SettingsHeader';
import { FontFamilies, Palette, Radii, Shadows, Spacing } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import type { Database } from '@/lib/database.types';
import { supabase } from '@/lib/supabase';
import { inferNeighborhoodFromAddress } from '@/data/apartments';
import { getListingLocationLabel } from '@/data/listings';
import { getErrorMessage } from '@/utils/errors';
import { hapticLight, hapticSelection } from '@/utils/haptics';
import { normalizeStandardRules } from '@/utils/houseRules';

type BookingRow = Database['public']['Tables']['bookings']['Row'];
type AdminBooking = Pick<
  BookingRow,
  | 'id'
  | 'check_in'
  | 'check_out'
  | 'total_amount'
  | 'guest_name'
  | 'guest_phone'
  | 'status'
  | 'deposit_status'
  | 'host_payout_status'
  | 'created_at'
> & {
  listing: {
    title: string;
    neighborhood: string | null;
    currency: string | null;
  } | null;
};

type BookingAction = 'deposit' | 'host-payout';
type BookingFilter = 'all' | 'pending' | 'confirmed' | 'cancelled';
type AdminTab = 'bookings' | 'listings';
type AdminListing = Omit<
  Pick<
    Database['public']['Tables']['listings']['Row'],
    | 'id'
    | 'title'
    | 'neighborhood'
    | 'address'
    | 'latitude'
    | 'longitude'
    | 'description'
    | 'max_guests'
    | 'bedrooms'
    | 'beds'
    | 'bathrooms'
    | 'amenities'
    | 'photo_categories'
    | 'safety'
    | 'standard_rules'
    | 'nightly_rate'
    | 'currency'
    | 'images'
    | 'status'
  >,
  'standard_rules'
> & {
  standard_rules: string[];
};
type AdminItem = AdminBooking | AdminListing;

const BOOKINGS_PAGE_SIZE = 500;
const LISTINGS_PAGE_SIZE = 500;
const ADMIN_BACKGROUND = '#F3F5F4';
const ADMIN_CARD_BACKGROUND = '#FFFFFF';
const ADMIN_CARD_BORDER = '#E3E8E5';
const ADMIN_SEGMENT_TRACK = '#E6EBE8';
const ADMIN_FOREST_GREEN = '#14532D';
const ADMIN_ATTENTION = '#9A6700';
const ADMIN_CARD_SHADOW = {
  shadowColor: '#15231B',
  shadowOffset: { width: 0, height: 1 },
  shadowOpacity: 0.035,
  shadowRadius: 4,
  elevation: 1,
};

function formatBookingDate(value: string): string {
  const date = new Date(`${value}T12:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function formatAmount(value: number, currency: string | null): string {
  const formattedValue = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
  return `${currency ?? 'Currency unavailable'} ${formattedValue}`;
}

function formatBookingStatus(value: string, isArabic: boolean): string {
  if (!isArabic) return value;
  const labels: Record<string, string> = {
    pending: 'معلقة',
    confirmed: 'مؤكدة',
    cancelled: 'ملغاة',
    declined: 'مرفوضة',
    completed: 'مكتملة',
    received: 'مستلم',
    paid: 'مدفوع',
  };
  return labels[value] ?? value;
}

export default function AdminBookingsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { profile, loading: authLoading, profileError } = useAuth();
  const { language, rowDirection, textAlign, writingDirection } = useLanguage();
  const isArabic = language === 'ar';
  const copy = isArabic
    ? {
        title: 'حجوزات الإدارة',
        subtitle: 'إدارة العربون ومدفوعات المضيفين.',
        bookings: 'الحجوزات',
        listings: 'القوائم',
        listingsTitle: 'مراجعة القوائم',
        listingsSubtitle: 'تحقق من القوائم الجديدة قبل عرضها للضيوف.',
        pendingReview: 'قيد المراجعة',
        approve: 'موافقة',
        pauseHide: 'إيقاف / إخفاء',
        perNight: 'لليلة',
        listingEmptyTitle: 'لا توجد قوائم للمراجعة',
        listingEmptySubtitle: 'ستظهر هنا القوائم الجديدة التي يرسلها المضيفون.',
        listingLoadError: 'تعذر تحميل القوائم',
        listingUpdateError: 'تعذر تحديث القائمة',
        viewDetails: 'عرض التفاصيل',
        photos: 'الصور',
        photosUnavailable: 'لا توجد صور مرفوعة',
        description: 'الوصف',
        mapPinUnavailable: 'لم يتم حفظ دبوس الخريطة',
        guests: 'الضيوف',
        bedrooms: 'غرف النوم',
        beds: 'الأسرّة',
        bathrooms: 'الحمامات',
        amenities: 'وسائل الراحة المختارة',
        noAmenities: 'لم يحدد المضيف وسائل راحة.',
        houseRules: 'قواعد المنزل المختارة',
        noHouseRules: 'لم يحدد المضيف قواعد للمنزل.',
        noSmoking: 'ممنوع التدخين',
        noParties: 'ممنوع إقامة الحفلات أو الفعاليات',
        quietHours: 'الهدوء بعد الساعة 10 مساءً',
        safetyDisclosures: 'إفصاحات السلامة',
        noSafetyDisclosures: 'لم يحدد المضيف إفصاحات للسلامة.',
        outdoorCameras: 'كاميرات مراقبة خارجية',
        noiseMonitor: 'جهاز مراقبة مستوى الضوضاء',
        weapons: 'أسلحة في العقار',
        pendingDeposits: 'العربون المعلّق',
        payoutsDue: 'مستحقات المضيفين',
        filters: {
          all: 'الكل',
          pending: 'معلقة',
          confirmed: 'مؤكدة',
          cancelled: 'ملغاة',
        },
        listingUnavailable: 'القائمة غير متاحة',
        neighborhoodUnavailable: 'الحي غير متاح',
        checkIn: 'تسجيل الوصول',
        checkOut: 'تسجيل المغادرة',
        guest: 'الضيف',
        nameUnavailable: 'الاسم غير متوفر',
        phone: 'الهاتف',
        phoneUnavailable: 'رقم الهاتف غير متوفر',
        totalPrice: 'السعر الإجمالي',
        deposit: 'عربون 30%',
        status: 'الحالة',
        hostPayout: 'دفعة المضيف',
        markDepositReceived: 'تسجيل استلام العربون',
        markHostPaid: 'تسجيل دفع مستحقات المضيف',
        updateError: 'تعذر تحديث الحجز',
        refreshError: 'تعذر تحديث الحجوزات',
        loadError: 'تعذر تحميل الحجوزات',
        emptyTitle: 'لا توجد حجوزات بعد',
        emptySubtitle: 'ستظهر هنا طلبات الضيوف الجديدة وحالات العربون.',
        noMatchesTitle: 'لا توجد حجوزات مطابقة',
        noMatchesSubtitle: 'جرّب تصفية أخرى لعرض الحجوزات.',
        refresh: 'تحديث',
        retry: 'إعادة المحاولة',
        accessError: 'تعذر التحقق من صلاحية الإدارة',
        accessRequired: 'يلزم الوصول بصلاحية إدارية',
        returnToProfile: 'العودة إلى الملف الشخصي',
        currencyUnavailable: 'العملة غير متاحة',
      }
    : {
        title: 'Admin Bookings',
        subtitle: 'Manage deposits and host payouts.',
        bookings: 'Bookings',
        listings: 'Listings',
        listingsTitle: 'Review listings',
        listingsSubtitle: 'Check new host listings before they go live.',
        pendingReview: 'Pending review',
        approve: 'Approve',
        pauseHide: 'Pause / Hide',
        perNight: 'per night',
        listingEmptyTitle: 'No listings to review',
        listingEmptySubtitle: 'New host submissions will appear here.',
        listingLoadError: 'Unable to load listings',
        listingUpdateError: 'Unable to update listing',
        viewDetails: 'View details',
        photos: 'Photos',
        photosUnavailable: 'No photos uploaded',
        description: 'Description',
        mapPinUnavailable: 'No map pin was saved',
        guests: 'Guests',
        bedrooms: 'Bedrooms',
        beds: 'Beds',
        bathrooms: 'Bathrooms',
        amenities: 'Selected amenities',
        noAmenities: 'No amenities selected by the host.',
        houseRules: 'Selected house rules',
        noHouseRules: 'No house rules selected by the host.',
        noSmoking: 'No smoking',
        noParties: 'No parties or events',
        quietHours: 'Quiet hours after 10 PM',
        safetyDisclosures: 'Safety disclosures',
        noSafetyDisclosures: 'No safety disclosures selected by the host.',
        outdoorCameras: 'Outdoor security cameras',
        noiseMonitor: 'Noise-level monitor',
        weapons: 'Weapons on the property',
        pendingDeposits: 'Pending Deposits',
        payoutsDue: 'Payouts Due',
        filters: {
          all: 'All',
          pending: 'Pending',
          confirmed: 'Confirmed',
          cancelled: 'Cancelled',
        },
        listingUnavailable: 'Listing unavailable',
        neighborhoodUnavailable: 'Neighborhood unavailable',
        checkIn: 'Check-in',
        checkOut: 'Check-out',
        guest: 'Guest',
        nameUnavailable: 'Name not provided',
        phone: 'Phone',
        phoneUnavailable: 'Phone not provided',
        totalPrice: 'Total price',
        deposit: '30% deposit',
        status: 'Status',
        hostPayout: 'Host payout',
        markDepositReceived: 'Mark Deposit Received',
        markHostPaid: 'Mark Host Paid',
        updateError: 'Unable to update booking',
        refreshError: 'Unable to refresh bookings',
        loadError: 'Unable to load bookings',
        emptyTitle: 'No bookings yet',
        emptySubtitle: 'New guest requests and deposit statuses will appear here.',
        noMatchesTitle: 'No matching bookings',
        noMatchesSubtitle: 'Try another filter to see your bookings.',
        refresh: 'Refresh',
        retry: 'Retry',
        accessError: 'Unable to verify admin access',
        accessRequired: 'Admin access required',
        returnToProfile: 'Return to Profile',
        currencyUnavailable: 'Currency unavailable',
      };
  const houseRuleLabels: Record<string, string> = {
    'No smoking': copy.noSmoking,
    'No parties or events': copy.noParties,
    'Quiet hours after 10 PM': copy.quietHours,
  };
  const isAdmin = profile?.is_admin === true;
  const [activeTab, setActiveTab] = useState<AdminTab>('bookings');
  const [bookings, setBookings] = useState<AdminBooking[]>([]);
  const [pendingListings, setPendingListings] = useState<AdminListing[]>([]);
  const [previewListing, setPreviewListing] = useState<AdminListing | null>(null);
  const [selectedFilter, setSelectedFilter] = useState<BookingFilter>('all');
  const [loading, setLoading] = useState(true);
  const [listingsLoading, setListingsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [listingsLoadError, setListingsLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<{
    bookingId: string;
    message: string;
  } | null>(null);
  const [listingActionError, setListingActionError] = useState<{
    listingId: string;
    message: string;
  } | null>(null);
  const [updatingBookingId, setUpdatingBookingId] = useState<string | null>(null);
  const [updatingListingId, setUpdatingListingId] = useState<string | null>(null);
  const summary = useMemo(
    () => ({
      bookings: bookings.length,
      pendingDeposits: bookings.filter((booking) => booking.deposit_status === 'pending').length,
      payoutsDue: bookings.filter((booking) => booking.host_payout_status !== 'paid').length,
    }),
    [bookings],
  );
  const summaryItems = [
    { key: 'bookings', label: copy.bookings, count: summary.bookings },
    { key: 'pendingDeposits', label: copy.pendingDeposits, count: summary.pendingDeposits },
    { key: 'payoutsDue', label: copy.payoutsDue, count: summary.payoutsDue },
  ];
  const filterOptions: { key: BookingFilter; label: string }[] = [
    { key: 'all', label: copy.filters.all },
    { key: 'pending', label: copy.filters.pending },
    { key: 'confirmed', label: copy.filters.confirmed },
    { key: 'cancelled', label: copy.filters.cancelled },
  ];
  const filteredBookings = useMemo(
    () =>
      bookings.filter(
        (booking) =>
          selectedFilter === 'all' || booking.status === selectedFilter,
      ),
    [bookings, selectedFilter],
  );

  const fetchBookings = useCallback(async (): Promise<AdminBooking[]> => {
    if (!isAdmin) return [];

    const allBookings: AdminBooking[] = [];
    let offset = 0;

    while (true) {
      const { data, error } = await supabase
        .from('host_booking_requests')
        .select(
          'id, check_in, check_out, total_amount, guest_name, guest_phone, status, deposit_status, host_payout_status, created_at, listing_title, neighborhood, currency',
        )
        .order('created_at', { ascending: false })
        .order('id', { ascending: false })
        .range(offset, offset + BOOKINGS_PAGE_SIZE - 1);

      if (error) throw error;
      allBookings.push(
        ...data.map(
          ({ listing_title, neighborhood, currency, ...booking }) => ({
            ...booking,
            listing: listing_title
              ? { title: listing_title, neighborhood, currency }
              : null,
          }),
        ),
      );
      if (data.length < BOOKINGS_PAGE_SIZE) break;
      offset += BOOKINGS_PAGE_SIZE;
    }

    return allBookings;
  }, [isAdmin]);

  const fetchPendingListings = useCallback(async (): Promise<AdminListing[]> => {
    if (!isAdmin) return [];

    const allListings: AdminListing[] = [];
    let offset = 0;

    while (true) {
      const { data, error } = await supabase
        .from('listings')
        .select(
          'id, title, neighborhood, address, latitude, longitude, description, max_guests, bedrooms, beds, bathrooms, amenities, photo_categories, safety, standard_rules, nightly_rate, currency, images, status',
        )
        .eq('status', 'pending_review')
        .order('created_at', { ascending: false })
        .order('id', { ascending: false })
        .range(offset, offset + LISTINGS_PAGE_SIZE - 1);

      if (error) throw error;
      allListings.push(
        ...data.map((listing) => ({
          ...listing,
          standard_rules: normalizeStandardRules(listing.standard_rules),
        })),
      );
      if (data.length < LISTINGS_PAGE_SIZE) break;
      offset += LISTINGS_PAGE_SIZE;
    }

    return allListings;
  }, [isAdmin]);

  useEffect(() => {
    if (authLoading || !isAdmin) return;

    let active = true;
    fetchBookings()
      .then((data) => {
        if (active) {
          setBookings(data);
          setLoadError(null);
        }
      })
      .catch((cause: unknown) => {
        console.error('Unable to load admin bookings.', cause);
        if (active) setLoadError(getErrorMessage(cause));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [authLoading, fetchBookings, isAdmin]);

  useEffect(() => {
    if (authLoading || !isAdmin) return;

    let active = true;
    fetchPendingListings()
      .then((data) => {
        if (active) {
          setPendingListings(data);
          setListingsLoadError(null);
        }
      })
      .catch((cause: unknown) => {
        console.error('Unable to load admin listings.', cause);
        if (active) setListingsLoadError(getErrorMessage(cause));
      })
      .finally(() => {
        if (active) setListingsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [authLoading, fetchPendingListings, isAdmin]);

  const refreshBookings = () => {
    setLoading(true);
    setLoadError(null);
    fetchBookings()
      .then(setBookings)
      .catch((cause: unknown) => {
        console.error('Unable to load admin bookings.', cause);
        setLoadError(getErrorMessage(cause));
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const refreshListings = () => {
    setListingsLoading(true);
    setListingsLoadError(null);
    fetchPendingListings()
      .then(setPendingListings)
      .catch((cause: unknown) => {
        console.error('Unable to refresh admin listings.', cause);
        setListingsLoadError(getErrorMessage(cause));
      })
      .finally(() => {
        setListingsLoading(false);
      });
  };

  const updateListingStatus = async (
    listingId: string,
    action: 'approve' | 'hide',
  ) => {
    if (updatingListingId || updatingBookingId) return;

    hapticLight();
    setUpdatingListingId(listingId);
    setListingActionError(null);

    try {
      const { data, error } = await supabase
        .from('listings')
        .update({ status: action === 'approve' ? 'active' : 'inactive' })
        .eq('id', listingId)
        .eq('status', 'pending_review')
        .select('id')
        .maybeSingle();

      if (error) throw error;
      if (!data) throw new Error('Listing is no longer pending review.');

      setPendingListings((current) =>
        current.filter((listing) => listing.id !== listingId),
      );
    } catch (cause) {
      console.error('Unable to update admin listing status.', cause);
      setListingActionError({ listingId, message: getErrorMessage(cause) });
    } finally {
      setUpdatingListingId(null);
    }
  };

  const updateBooking = async (bookingId: string, action: BookingAction) => {
    if (updatingBookingId || updatingListingId) return;

    hapticLight();
    setUpdatingBookingId(bookingId);
    setActionError(null);

    const updates: Database['public']['Tables']['bookings']['Update'] =
      action === 'deposit'
        ? { deposit_status: 'received', status: 'confirmed' }
        : { host_payout_status: 'paid' };

    try {
      const { error } = await supabase
        .from('bookings')
        .update(updates)
        .eq('id', bookingId)
        .select('id')
        .single();

      if (error) throw error;

      setBookings((current) =>
        current.map((booking) => {
          if (booking.id !== bookingId) return booking;
          return action === 'deposit'
            ? { ...booking, deposit_status: 'received', status: 'confirmed' }
            : { ...booking, host_payout_status: 'paid' };
        }),
      );
    } catch (cause) {
      console.error('Unable to update admin booking payment status.', cause);
      setActionError({ bookingId, message: getErrorMessage(cause) });
    } finally {
      setUpdatingBookingId(null);
    }
  };

  const renderBooking = ({ item }: { item: AdminBooking }) => {
    const depositReceived =
      item.deposit_status === 'received' && item.status === 'confirmed';
    const hostPaid = item.host_payout_status === 'paid';
    const actionsDisabled =
      updatingBookingId !== null || updatingListingId !== null;

    return (
      <View style={styles.bookingCard}>
        <View style={[styles.bookingHeading, { flexDirection: rowDirection }]}>
          <View style={styles.bookingTitleBlock}>
            <Text style={[styles.listingTitle, { textAlign, writingDirection }]}>
              {item.listing?.title ?? copy.listingUnavailable}
            </Text>
            <Text style={[styles.neighborhood, { textAlign, writingDirection }]}>
              {item.listing?.neighborhood ?? copy.neighborhoodUnavailable}
            </Text>
          </View>
          <View
            style={[
              styles.bookingStatusBadge,
              { flexDirection: rowDirection },
              item.status === 'pending'
                ? styles.bookingStatusPending
                : item.status === 'confirmed'
                  ? styles.bookingStatusConfirmed
                  : styles.bookingStatusOther,
            ]}>
            <View
              style={[
                styles.bookingStatusDot,
                item.status === 'pending'
                  ? styles.bookingStatusDotPending
                  : item.status === 'confirmed'
                    ? styles.bookingStatusDotConfirmed
                    : styles.bookingStatusDotOther,
              ]}
            />
            <Text
              style={[
                styles.bookingStatusBadgeText,
                item.status === 'pending' && styles.bookingStatusPendingText,
                { writingDirection },
              ]}>
              {formatBookingStatus(item.status, isArabic)}
            </Text>
          </View>
        </View>

        <View style={[styles.datePanel, { flexDirection: rowDirection }]}>
          <View style={styles.dateCell}>
            <Text style={[styles.dateLabel, { textAlign, writingDirection }]}>
              {copy.checkIn}
            </Text>
            <Text style={[styles.dateValue, { textAlign, writingDirection }]}>
              {formatBookingDate(item.check_in)}
            </Text>
          </View>
          <View style={styles.dateDivider} />
          <View style={styles.dateCell}>
            <Text style={[styles.dateLabel, { textAlign, writingDirection }]}>
              {copy.checkOut}
            </Text>
            <Text style={[styles.dateValue, { textAlign, writingDirection }]}>
              {formatBookingDate(item.check_out)}
            </Text>
          </View>
        </View>

        <View style={styles.guestBlock}>
          <Text style={[styles.detailText, { textAlign, writingDirection }]}>
            {copy.guest}: {item.guest_name || copy.nameUnavailable}
          </Text>
          <Text style={[styles.detailText, { textAlign, writingDirection }]}>
            {copy.phone}: {item.guest_phone || copy.phoneUnavailable}
          </Text>
        </View>

        <View style={styles.amountBlock}>
          <View style={[styles.amountRow, { flexDirection: rowDirection }]}>
            <Text style={[styles.amountLabel, { textAlign, writingDirection }]}>
              {copy.totalPrice}
            </Text>
            <Text style={[styles.amountValue, { textAlign, writingDirection }]}>
              {formatAmount(
                item.total_amount,
                item.listing?.currency ?? copy.currencyUnavailable,
              )}
            </Text>
          </View>
          <View style={[styles.amountRow, { flexDirection: rowDirection }]}>
            <Text style={[styles.amountLabel, { textAlign, writingDirection }]}>
              {copy.deposit}
            </Text>
            <Text style={[styles.amountValue, { textAlign, writingDirection }]}>
              {formatAmount(
                item.total_amount * 0.3,
                item.listing?.currency ?? copy.currencyUnavailable,
              )}
            </Text>
          </View>
        </View>

        <View style={[styles.paymentStatuses, { flexDirection: rowDirection }]}>
          <View style={[styles.paymentStatusChip, { flexDirection: rowDirection }]}>
            <Text style={[styles.paymentStatusLabel, { writingDirection }]}>
              {copy.deposit}
            </Text>
            <Text style={[styles.paymentStatusValue, { writingDirection }]}>
              {formatBookingStatus(item.deposit_status, isArabic)}
            </Text>
          </View>
          <View style={[styles.paymentStatusChip, { flexDirection: rowDirection }]}>
            <Text style={[styles.paymentStatusLabel, { writingDirection }]}>
              {copy.hostPayout}
            </Text>
            <Text style={[styles.paymentStatusValue, { writingDirection }]}>
              {formatBookingStatus(item.host_payout_status, isArabic)}
            </Text>
          </View>
        </View>
        {actionError?.bookingId === item.id ? (
          <Text style={[styles.errorText, { textAlign, writingDirection }]}>
            {copy.updateError}: {actionError.message}
          </Text>
        ) : null}

        <View style={[styles.actions, { flexDirection: rowDirection }]}>
          <PressableScale
            accessibilityRole="button"
            accessibilityState={{ disabled: actionsDisabled || depositReceived }}
            disabled={actionsDisabled || depositReceived}
            onPress={() => void updateBooking(item.id, 'deposit')}
            style={[
              styles.actionButton,
              styles.depositButton,
              (actionsDisabled || depositReceived) && styles.disabledButton,
            ]}>
            <Text numberOfLines={2} style={[styles.depositButtonText, { writingDirection }]}>
              {copy.markDepositReceived}
            </Text>
          </PressableScale>
          <PressableScale
            accessibilityRole="button"
            accessibilityState={{ disabled: actionsDisabled || hostPaid }}
            disabled={actionsDisabled || hostPaid}
            onPress={() => void updateBooking(item.id, 'host-payout')}
            style={[
              styles.actionButton,
              styles.payoutButton,
              (actionsDisabled || hostPaid) && styles.disabledButton,
            ]}>
            <Text numberOfLines={2} style={[styles.payoutButtonText, { writingDirection }]}>
              {copy.markHostPaid}
            </Text>
          </PressableScale>
        </View>
      </View>
    );
  };

  const renderListing = ({ item }: { item: AdminListing }) => {
    const isUpdating = updatingListingId === item.id;
    const actionsDisabled = updatingBookingId !== null || updatingListingId !== null;

    return (
      <View style={styles.reviewCard}>
        <View style={[styles.reviewHeader, { flexDirection: rowDirection }]}>
          {item.images[0] ? (
            <Image
              source={{ uri: item.images[0] }}
              style={styles.reviewImage}
              contentFit="cover"
              transition={150}
            />
          ) : (
            <View style={styles.reviewImagePlaceholder}>
              <HomeSmallIcon size={28} color={Palette.primary} />
            </View>
          )}
          <View style={styles.reviewDetails}>
            <Text style={[styles.listingTitle, { textAlign, writingDirection }]}>
              {item.title}
            </Text>
            <Text style={[styles.neighborhood, { textAlign, writingDirection }]}>
              {getListingLocationLabel(item.neighborhood, item.address)}
            </Text>
            <Text style={[styles.reviewPrice, { textAlign, writingDirection }]}>
              {formatAmount(item.nightly_rate, item.currency)} {copy.perNight}
            </Text>
            <View
              style={[
                styles.pendingBadge,
                {
                  alignSelf: isArabic ? 'flex-end' : 'flex-start',
                  flexDirection: rowDirection,
                },
              ]}>
              <View style={styles.pendingDot} />
              <Text style={[styles.pendingBadgeText, { writingDirection }]}>
                {copy.pendingReview}
              </Text>
            </View>
          </View>
        </View>
        <PressableScale
          accessibilityRole="button"
          onPress={() => setPreviewListing(item)}
          style={styles.viewDetailsButton}>
          <Text style={[styles.viewDetailsButtonText, { writingDirection }]}>
            {copy.viewDetails}
          </Text>
        </PressableScale>
        {listingActionError?.listingId === item.id ? (
          <Text style={[styles.errorText, { textAlign, writingDirection }]}>
            {copy.listingUpdateError}: {listingActionError.message}
          </Text>
        ) : null}
        <View style={[styles.reviewActions, { flexDirection: 'row' }]}>
          <PressableScale
            accessibilityRole="button"
            accessibilityState={{ disabled: actionsDisabled }}
            disabled={actionsDisabled}
            onPress={() => void updateListingStatus(item.id, 'approve')}
            containerStyle={styles.reviewActionContainer}
            style={[
              styles.reviewActionButton,
              styles.approveButton,
              actionsDisabled && styles.disabledButton,
            ]}>
            {isUpdating ? (
              <ActivityIndicator color={Palette.textInverse} />
            ) : (
              <Text style={[styles.approveButtonText, { writingDirection }]}>
                {copy.approve}
              </Text>
            )}
          </PressableScale>
          <PressableScale
            accessibilityRole="button"
            accessibilityState={{ disabled: actionsDisabled }}
            disabled={actionsDisabled}
            onPress={() => void updateListingStatus(item.id, 'hide')}
            containerStyle={styles.reviewActionContainer}
            style={[
              styles.reviewActionButton,
              styles.hideButton,
              actionsDisabled && styles.disabledButton,
            ]}>
            {isUpdating ? (
              <ActivityIndicator color={Palette.primary} />
            ) : (
              <Text style={[styles.hideButtonText, { writingDirection }]}>
                {copy.pauseHide}
              </Text>
            )}
          </PressableScale>
        </View>
      </View>
    );
  };

  const listData: AdminItem[] =
    activeTab === 'bookings' ? filteredBookings : pendingListings;

  const renderAdminItem = ({ item }: { item: AdminItem }) =>
    'guest_name' in item
      ? renderBooking({ item })
      : renderListing({ item });

  return (
    <View style={styles.screen}>
      <SettingsHeader />
      {authLoading ? (
        <View style={styles.accessState}>
          <ActivityIndicator color={Palette.primary} />
        </View>
      ) : profileError ? (
        <View style={styles.accessState}>
          <Text style={[styles.accessTitle, { textAlign, writingDirection }]}>
            {copy.accessError}
          </Text>
          <Text style={styles.accessMessage}>{profileError.message}</Text>
        </View>
      ) : !isAdmin ? (
        <View style={styles.accessState}>
          <Text style={[styles.accessTitle, { textAlign, writingDirection }]}>
            {copy.accessRequired}
          </Text>
          <PressableScale
            accessibilityRole="button"
            onPress={() => router.replace('/(tabs)/profile' as Href)}
            style={styles.backToProfileButton}>
            <Text style={[styles.backToProfileText, { writingDirection }]}>
              {copy.returnToProfile}
            </Text>
          </PressableScale>
        </View>
      ) : (
        <FlatList
          data={listData}
          keyExtractor={(item) => item.id}
          renderItem={renderAdminItem}
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: Math.max(insets.bottom, Spacing.base) + Spacing.base },
          ]}
          showsVerticalScrollIndicator={false}
          refreshing={activeTab === 'bookings' ? loading : listingsLoading}
          onRefresh={activeTab === 'bookings' ? refreshBookings : refreshListings}
          ListHeaderComponent={
            <View style={styles.listHeader}>
              <Text style={[styles.title, { textAlign, writingDirection }]}>
                {activeTab === 'bookings' ? copy.title : copy.listingsTitle}
              </Text>
              <Text style={[styles.subtitle, { textAlign, writingDirection }]}>
                {activeTab === 'bookings' ? copy.subtitle : copy.listingsSubtitle}
              </Text>
              <View style={[styles.adminTabs, { flexDirection: rowDirection }]}>
                {([
                  { key: 'bookings', label: copy.bookings },
                  { key: 'listings', label: copy.listings },
                ] as const).map((tab) => {
                  const isSelected = activeTab === tab.key;
                  return (
                    <PressableScale
                      key={tab.key}
                      accessibilityRole="tab"
                      accessibilityState={{ selected: isSelected }}
                      onPress={() => {
                        hapticSelection();
                        setActiveTab(tab.key);
                      }}
                      containerStyle={styles.adminTabContainer}
                      style={[
                        styles.adminTab,
                        isSelected && styles.adminTabSelected,
                      ]}>
                      <Text
                        style={[
                          styles.adminTabText,
                          isSelected && styles.adminTabTextSelected,
                          { writingDirection },
                        ]}>
                        {tab.label}
                      </Text>
                    </PressableScale>
                  );
                })}
              </View>
              {activeTab === 'bookings' ? (
                <>
                  <View style={[styles.summaryPanel, { flexDirection: rowDirection }]}>
                    {summaryItems.map((item, index) => (
                      <React.Fragment key={item.key}>
                        {index > 0 ? <View style={styles.summaryDivider} /> : null}
                        <View style={styles.summaryMetric}>
                          <Text
                            style={[
                              styles.summaryValue,
                              item.key !== 'bookings' &&
                                item.count > 0 &&
                                styles.summaryValueAttention,
                            ]}>
                            {loading && bookings.length === 0
                              ? '—'
                              : item.count.toLocaleString('en-US')}
                          </Text>
                          <Text
                            numberOfLines={2}
                            style={[
                              styles.summaryLabel,
                              { textAlign: 'center', writingDirection },
                            ]}>
                            {item.label}
                          </Text>
                        </View>
                      </React.Fragment>
                    ))}
                  </View>
                  <ScrollView
                    key={isArabic ? 'booking-filters-rtl' : 'booking-filters-ltr'}
                    horizontal
                    style={styles.filterScroll}
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={[
                      styles.filterContent,
                      { flexDirection: rowDirection },
                    ]}>
                    {filterOptions.map((option) => {
                      const isSelected = selectedFilter === option.key;
                      return (
                        <Pressable
                          key={option.key}
                          accessibilityRole="button"
                          accessibilityState={{ selected: isSelected }}
                          hitSlop={4}
                          onPress={() => {
                            hapticSelection();
                            setSelectedFilter(option.key);
                          }}
                          style={({ pressed }) => [
                            styles.filterPill,
                            isSelected && styles.filterPillSelected,
                            pressed && styles.filterPillPressed,
                          ]}>
                          <Text
                            numberOfLines={1}
                            style={[
                              styles.filterPillText,
                              isSelected && styles.filterPillTextSelected,
                              { writingDirection },
                            ]}>
                            {option.label}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </ScrollView>
                  {loadError && bookings.length > 0 ? (
                    <Text style={[styles.errorText, { textAlign, writingDirection }]}>
                      {copy.refreshError}: {loadError}
                    </Text>
                  ) : null}
                </>
              ) : listingsLoadError && pendingListings.length > 0 ? (
                <Text style={[styles.errorText, { textAlign, writingDirection }]}>
                  {copy.listingLoadError}: {listingsLoadError}
                </Text>
              ) : null}
            </View>
          }
          ListEmptyComponent={
            activeTab === 'bookings' ? (
              loading ? (
                <ActivityIndicator color={Palette.primary} style={styles.emptyState} />
              ) : loadError ? (
                <View style={styles.emptyState}>
                  <Text style={[styles.errorText, { textAlign, writingDirection }]}>
                    {copy.loadError}: {loadError}
                  </Text>
                  <PressableScale
                    accessibilityRole="button"
                    onPress={refreshBookings}
                    style={styles.retryButton}>
                    <Text style={[styles.retryButtonText, { writingDirection }]}>
                      {copy.retry}
                    </Text>
                  </PressableScale>
                </View>
              ) : (
                <View style={styles.emptyStateWrap}>
                  <View style={styles.emptyStateContent}>
                    <View style={styles.emptyIconCircle}>
                      <View
                        accessibilityElementsHidden
                        importantForAccessibility="no-hide-descendants">
                        <CalendarOutlineIcon size={24} color={Palette.primary} />
                      </View>
                    </View>
                    <View style={styles.emptyStateCopy}>
                      <Text
                        style={[
                          styles.emptyTitle,
                          { textAlign: 'center', writingDirection },
                        ]}>
                        {bookings.length === 0 ? copy.emptyTitle : copy.noMatchesTitle}
                      </Text>
                      <Text
                        style={[
                          styles.emptySubtitle,
                          { textAlign: 'center', writingDirection },
                        ]}>
                        {bookings.length === 0
                          ? copy.emptySubtitle
                          : copy.noMatchesSubtitle}
                      </Text>
                    </View>
                    <PressableScale
                      accessibilityRole="button"
                      onPress={refreshBookings}
                      containerStyle={styles.emptyRefreshContainer}
                      style={styles.emptyRefreshButton}>
                      <Text style={[styles.emptyRefreshText, { writingDirection }]}>
                        {copy.refresh}
                      </Text>
                    </PressableScale>
                  </View>
                </View>
              )
            ) : listingsLoading ? (
              <ActivityIndicator color={Palette.primary} style={styles.emptyState} />
            ) : listingsLoadError ? (
              <View style={styles.emptyState}>
                <Text style={[styles.errorText, { textAlign, writingDirection }]}>
                  {copy.listingLoadError}: {listingsLoadError}
                </Text>
                <PressableScale
                  accessibilityRole="button"
                  onPress={refreshListings}
                  style={styles.retryButton}>
                  <Text style={[styles.retryButtonText, { writingDirection }]}>
                    {copy.retry}
                  </Text>
                </PressableScale>
              </View>
            ) : (
              <View style={styles.emptyStateWrap}>
                <View style={styles.emptyStateContent}>
                  <View style={styles.emptyIconCircle}>
                    <View
                      accessibilityElementsHidden
                      importantForAccessibility="no-hide-descendants">
                      <HomeSmallIcon size={26} color={Palette.primary} />
                    </View>
                  </View>
                  <View style={styles.emptyStateCopy}>
                    <Text
                      style={[
                        styles.emptyTitle,
                        { textAlign: 'center', writingDirection },
                      ]}>
                      {copy.listingEmptyTitle}
                    </Text>
                    <Text
                      style={[
                        styles.emptySubtitle,
                        { textAlign: 'center', writingDirection },
                      ]}>
                      {copy.listingEmptySubtitle}
                    </Text>
                  </View>
                  <PressableScale
                    accessibilityRole="button"
                    onPress={refreshListings}
                    containerStyle={styles.emptyRefreshContainer}
                    style={styles.emptyRefreshButton}>
                    <Text style={[styles.emptyRefreshText, { writingDirection }]}>
                      {copy.refresh}
                    </Text>
                  </PressableScale>
                </View>
              </View>
            )
          }
        />
      )}
      <Modal
        visible={previewListing !== null}
        animationType="slide"
        onRequestClose={() => setPreviewListing(null)}>
        {previewListing ? (
          <View
            style={[
              styles.previewModal,
              {
                paddingTop: insets.top + 8,
                paddingBottom: Math.max(insets.bottom, Spacing.base),
              },
            ]}>
            <View style={[styles.previewHeader, { flexDirection: rowDirection }]}>
              <Text
                accessibilityRole="header"
                style={[styles.previewTitle, { textAlign, writingDirection }]}>
                {previewListing.title}
              </Text>
              <PressableScale
                accessibilityRole="button"
                accessibilityLabel={isArabic ? 'إغلاق' : 'Close listing details'}
                onPress={() => setPreviewListing(null)}
                style={styles.previewCloseButton}>
                <Text style={styles.previewCloseText}>×</Text>
              </PressableScale>
            </View>
            <ScrollView
              contentContainerStyle={styles.previewContent}
              showsVerticalScrollIndicator={false}>
              <Text style={[styles.previewSectionTitle, { textAlign, writingDirection }]}>
                {copy.photos}
              </Text>
              {previewListing.images.length > 0 ? (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.previewPhotos}>
                  {previewListing.images.map((uri, index) => (
                    <Image
                      key={`${previewListing.id}-photo-${index}`}
                      source={{ uri }}
                      style={styles.previewPhoto}
                      contentFit="cover"
                    />
                  ))}
                </ScrollView>
              ) : (
                <Text style={[styles.previewBodyText, { textAlign, writingDirection }]}>
                  {copy.photosUnavailable}
                </Text>
              )}

              <View style={styles.previewSection}>
                <Text style={[styles.previewSectionTitle, { textAlign, writingDirection }]}>
                  {previewListing.neighborhood ?? copy.neighborhoodUnavailable}
                </Text>
                {previewListing.latitude !== null && previewListing.longitude !== null ? (
                  <>
                    <NeighborhoodMap
                      neighborhood={inferNeighborhoodFromAddress(
                        `${previewListing.neighborhood ?? ''} ${previewListing.address ?? ''}`,
                      )}
                      latitude={previewListing.latitude}
                      longitude={previewListing.longitude}
                      title={`${previewListing.neighborhood ?? copy.neighborhoodUnavailable} · Addis Ababa`}
                      subtitle={previewListing.address ?? previewListing.neighborhood ?? ''}
                    />
                    <Text style={[styles.previewCoordinate, { textAlign, writingDirection }]}>
                      {previewListing.latitude.toFixed(5)}, {previewListing.longitude.toFixed(5)}
                    </Text>
                  </>
                ) : (
                  <Text style={[styles.previewBodyText, { textAlign, writingDirection }]}>
                    {copy.mapPinUnavailable}
                  </Text>
                )}
              </View>

              <View style={styles.previewSection}>
                <Text style={[styles.previewMeta, { textAlign, writingDirection }]}>
                  {formatAmount(previewListing.nightly_rate, previewListing.currency)} {copy.perNight}
                </Text>
                {[
                  [copy.guests, previewListing.max_guests],
                  [copy.bedrooms, previewListing.bedrooms],
                  [copy.beds, previewListing.beds],
                  [copy.bathrooms, previewListing.bathrooms],
                ].map(([label, count]) => (
                  <Text
                    key={label}
                    style={[styles.previewBodyText, { textAlign, writingDirection }]}>
                    {label}: {count}
                  </Text>
                ))}
              </View>

              <View style={styles.previewSection}>
                <Text style={[styles.previewSectionTitle, { textAlign, writingDirection }]}>
                  {copy.description}
                </Text>
                <Text style={[styles.previewBodyText, { textAlign, writingDirection }]}>
                  {previewListing.description || '—'}
                </Text>
              </View>

              <View style={styles.previewSection}>
                <Text style={[styles.previewSectionTitle, { textAlign, writingDirection }]}>
                  {copy.amenities}
                </Text>
                {previewListing.amenities.length > 0 ? (
                  <View style={[styles.previewAmenities, { flexDirection: rowDirection }]}>
                    {previewListing.amenities.map((amenity) => (
                      <View key={amenity} style={styles.previewAmenity}>
                        <Text style={[styles.previewAmenityText, { writingDirection }]}>
                          {amenity}
                        </Text>
                      </View>
                    ))}
                  </View>
                ) : (
                  <Text style={[styles.previewBodyText, { textAlign, writingDirection }]}>
                    {copy.noAmenities}
                  </Text>
                )}
              </View>

              <View style={styles.previewSection}>
                <Text style={[styles.previewSectionTitle, { textAlign, writingDirection }]}>
                  {copy.houseRules}
                </Text>
                {previewListing.standard_rules.length > 0 ? (
                  <View style={[styles.previewAmenities, { flexDirection: rowDirection }]}>
                    {previewListing.standard_rules.map((rule) => (
                      <View key={rule} style={styles.previewAmenity}>
                        <Text style={[styles.previewAmenityText, { writingDirection }]}>
                          {houseRuleLabels[rule] ?? rule}
                        </Text>
                      </View>
                    ))}
                  </View>
                ) : (
                  <Text style={[styles.previewBodyText, { textAlign, writingDirection }]}>
                    {copy.noHouseRules}
                  </Text>
                )}
              </View>

              <View style={styles.previewSection}>
                <Text style={[styles.previewSectionTitle, { textAlign, writingDirection }]}>
                  {copy.safetyDisclosures}
                </Text>
                {previewListing.safety.outdoorCameras ||
                previewListing.safety.noiseMonitor ||
                previewListing.safety.weapons ? (
                  <View style={styles.previewSafetyList}>
                    {previewListing.safety.outdoorCameras ? (
                      <View>
                        <Text style={[styles.previewBodyText, { textAlign, writingDirection }]}>
                          {copy.outdoorCameras}
                        </Text>
                        {previewListing.safety.outdoorCameraDetails.trim() ? (
                          <Text
                            style={[
                              styles.previewSafetyDetail,
                              { textAlign, writingDirection },
                            ]}>
                            {previewListing.safety.outdoorCameraDetails}
                          </Text>
                        ) : null}
                      </View>
                    ) : null}
                    {previewListing.safety.noiseMonitor ? (
                      <Text style={[styles.previewBodyText, { textAlign, writingDirection }]}>
                        {copy.noiseMonitor}
                      </Text>
                    ) : null}
                    {previewListing.safety.weapons ? (
                      <Text style={[styles.previewBodyText, { textAlign, writingDirection }]}>
                        {copy.weapons}
                      </Text>
                    ) : null}
                  </View>
                ) : (
                  <Text style={[styles.previewBodyText, { textAlign, writingDirection }]}>
                    {copy.noSafetyDisclosures}
                  </Text>
                )}
              </View>
            </ScrollView>
          </View>
        ) : null}
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: ADMIN_BACKGROUND,
  },
  listContent: {
    flexGrow: 1,
    paddingHorizontal: Spacing.base,
    paddingTop: 18,
  },
  listHeader: {
    gap: 10,
    marginBottom: 18,
  },
  adminTabs: {
    alignItems: 'center',
    backgroundColor: ADMIN_SEGMENT_TRACK,
    borderRadius: Radii.pill,
    gap: 2,
    height: 40,
    padding: 4,
    width: '100%',
    marginTop: 4,
  },
  adminTabContainer: {
    flex: 1,
    minWidth: 0,
  },
  adminTab: {
    alignItems: 'center',
    flex: 1,
    height: 32,
    justifyContent: 'center',
    minHeight: 32,
    minWidth: 0,
    borderRadius: Radii.pill,
    paddingHorizontal: 10,
  },
  adminTabSelected: {
    backgroundColor: ADMIN_CARD_BACKGROUND,
    ...Shadows.card,
  },
  adminTabText: {
    color: Palette.textSecondary,
    fontFamily: FontFamilies.medium,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    width: '100%',
  },
  adminTabTextSelected: {
    color: Palette.primary,
    fontFamily: FontFamilies.semiBold,
  },
  summaryPanel: {
    alignItems: 'stretch',
    backgroundColor: ADMIN_CARD_BACKGROUND,
    borderColor: ADMIN_CARD_BORDER,
    borderRadius: 16,
    borderWidth: 1,
    marginTop: 4,
    paddingHorizontal: 12,
    paddingVertical: 14,
    ...ADMIN_CARD_SHADOW,
  },
  summaryMetric: {
    alignItems: 'center',
    flex: 1,
    gap: 3,
    justifyContent: 'flex-start',
    minWidth: 0,
    paddingHorizontal: 4,
  },
  summaryDivider: {
    alignSelf: 'stretch',
    backgroundColor: ADMIN_CARD_BORDER,
    marginVertical: 4,
    width: 1,
  },
  summaryValue: {
    color: ADMIN_FOREST_GREEN,
    fontFamily: FontFamilies.semiBold,
    fontSize: 22,
    lineHeight: 28,
  },
  summaryValueAttention: {
    color: ADMIN_ATTENTION,
  },
  summaryLabel: {
    color: Palette.textSecondary,
    fontFamily: FontFamilies.medium,
    fontSize: 12,
    lineHeight: 16,
    minHeight: 32,
  },
  filterScroll: {
    marginHorizontal: -Spacing.base,
  },
  filterContent: {
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 2,
  },
  filterPill: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: ADMIN_CARD_BACKGROUND,
    borderColor: ADMIN_CARD_BORDER,
    borderRadius: Radii.pill,
    borderWidth: 1,
    flexShrink: 0,
    justifyContent: 'center',
    minHeight: 36,
    paddingHorizontal: 14,
    paddingVertical: 4,
  },
  filterPillSelected: {
    borderColor: Palette.primary,
  },
  filterPillPressed: {
    opacity: 0.72,
  },
  filterPillText: {
    color: Palette.textPrimary,
    flexShrink: 0,
    fontFamily: FontFamilies.medium,
    fontSize: 13,
    lineHeight: 18.5,
  },
  filterPillTextSelected: {
    color: Palette.primary,
  },
  title: {
    color: Palette.textPrimary,
    fontFamily: FontFamilies.semiBold,
    fontSize: 26,
    lineHeight: 34,
  },
  subtitle: {
    color: Palette.textSecondary,
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    lineHeight: 20,
  },
  bookingCard: {
    backgroundColor: ADMIN_CARD_BACKGROUND,
    borderColor: ADMIN_CARD_BORDER,
    borderRadius: 20,
    borderWidth: 1,
    gap: 12,
    marginBottom: 14,
    padding: 16,
    ...ADMIN_CARD_SHADOW,
  },
  reviewCard: {
    backgroundColor: ADMIN_CARD_BACKGROUND,
    borderColor: ADMIN_CARD_BORDER,
    borderRadius: 20,
    borderWidth: 1,
    gap: 14,
    marginBottom: 14,
    padding: 14,
    ...ADMIN_CARD_SHADOW,
  },
  reviewHeader: {
    alignItems: 'center',
    gap: 12,
  },
  reviewImage: {
    backgroundColor: Palette.surfaceMuted,
    borderRadius: 12,
    height: 104,
    width: 104,
  },
  reviewImagePlaceholder: {
    alignItems: 'center',
    backgroundColor: Palette.primarySoft,
    borderRadius: 12,
    height: 104,
    justifyContent: 'center',
    width: 104,
  },
  reviewDetails: {
    flex: 1,
    gap: 4,
    minWidth: 0,
  },
  reviewPrice: {
    color: Palette.primary,
    fontFamily: FontFamilies.semiBold,
    fontSize: 14,
    lineHeight: 20,
  },
  pendingBadge: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: Palette.primarySoft,
    borderRadius: Radii.pill,
    gap: 6,
    marginTop: 3,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  pendingBadgeText: {
    color: Palette.textPrimary,
    fontFamily: FontFamilies.medium,
    fontSize: 11,
    lineHeight: 15,
  },
  pendingDot: {
    backgroundColor: '#E59500',
    borderRadius: 4,
    height: 8,
    width: 8,
  },
  viewDetailsButton: {
    alignItems: 'center',
    alignSelf: 'stretch',
    backgroundColor: Palette.surfaceMuted,
    borderRadius: Radii.pill,
    justifyContent: 'center',
    minHeight: 40,
  },
  viewDetailsButtonText: {
    color: Palette.primary,
    fontFamily: FontFamilies.medium,
    fontSize: 13,
    lineHeight: 18,
  },
  reviewActions: {
    gap: 10,
    width: '100%',
  },
  reviewActionContainer: {
    flex: 1,
    minWidth: 0,
  },
  reviewActionButton: {
    alignItems: 'center',
    borderRadius: Radii.pill,
    height: 42,
    justifyContent: 'center',
    minWidth: 0,
    paddingHorizontal: 8,
    width: '100%',
  },
  approveButton: {
    backgroundColor: Palette.primary,
  },
  approveButtonText: {
    color: Palette.textInverse,
    fontFamily: FontFamilies.medium,
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'center',
  },
  hideButton: {
    backgroundColor: Palette.surface,
    borderColor: Palette.border,
    borderWidth: 1,
  },
  hideButtonText: {
    color: Palette.textPrimary,
    fontFamily: FontFamilies.medium,
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'center',
  },
  bookingHeading: {
    alignItems: 'flex-start',
    gap: 12,
    justifyContent: 'space-between',
  },
  bookingTitleBlock: {
    flex: 1,
    gap: 3,
    minWidth: 0,
  },
  listingTitle: {
    color: Palette.textPrimary,
    fontFamily: FontFamilies.semiBold,
    fontSize: 18,
    lineHeight: 26,
  },
  neighborhood: {
    color: Palette.textSecondary,
    fontFamily: FontFamilies.regular,
    fontSize: 13,
    lineHeight: 19,
  },
  bookingStatusBadge: {
    alignItems: 'center',
    borderRadius: Radii.pill,
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 7,
  },
  bookingStatusPending: {
    backgroundColor: '#FFF5DB',
  },
  bookingStatusConfirmed: {
    backgroundColor: Palette.primarySoft,
  },
  bookingStatusOther: {
    backgroundColor: Palette.surfaceMuted,
  },
  bookingStatusDot: {
    borderRadius: 4,
    height: 7,
    width: 7,
  },
  bookingStatusDotPending: {
    backgroundColor: '#D18B00',
  },
  bookingStatusDotConfirmed: {
    backgroundColor: Palette.primary,
  },
  bookingStatusDotOther: {
    backgroundColor: Palette.textMuted,
  },
  bookingStatusBadgeText: {
    color: Palette.primary,
    fontFamily: FontFamilies.semiBold,
    fontSize: 12,
    lineHeight: 16,
  },
  bookingStatusPendingText: {
    color: '#8A5A00',
  },
  datePanel: {
    alignItems: 'center',
    backgroundColor: Palette.surfaceMuted,
    borderRadius: 14,
    gap: 12,
    padding: 12,
  },
  dateCell: {
    flex: 1,
    gap: 4,
    minWidth: 0,
  },
  dateLabel: {
    color: Palette.textSecondary,
    fontFamily: FontFamilies.medium,
    fontSize: 12,
    lineHeight: 16,
  },
  dateValue: {
    color: Palette.textPrimary,
    fontFamily: FontFamilies.semiBold,
    fontSize: 14,
    lineHeight: 20,
  },
  dateDivider: {
    alignSelf: 'stretch',
    backgroundColor: Palette.border,
    width: 1,
  },
  guestBlock: {
    gap: 3,
  },
  detailText: {
    color: Palette.textSecondary,
    fontFamily: FontFamilies.regular,
    fontSize: 13,
    lineHeight: 19,
  },
  amountBlock: {
    gap: 7,
    paddingHorizontal: 2,
    paddingVertical: 3,
  },
  amountRow: {
    alignItems: 'center',
    gap: 8,
    justifyContent: 'space-between',
  },
  amountLabel: {
    color: Palette.textSecondary,
    flexShrink: 1,
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    lineHeight: 20,
  },
  amountValue: {
    color: Palette.textPrimary,
    flexShrink: 1,
    fontFamily: FontFamilies.semiBold,
    fontSize: 14,
    lineHeight: 20,
  },
  paymentStatuses: {
    flexWrap: 'wrap',
    gap: 6,
  },
  paymentStatusChip: {
    alignItems: 'center',
    backgroundColor: Palette.surfaceMuted,
    borderRadius: 10,
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  paymentStatusLabel: {
    color: Palette.textSecondary,
    fontFamily: FontFamilies.regular,
    fontSize: 11,
    lineHeight: 15,
  },
  paymentStatusValue: {
    color: Palette.textPrimary,
    fontFamily: FontFamilies.medium,
    fontSize: 12,
    lineHeight: 16,
  },
  actions: {
    gap: 10,
  },
  actionButton: {
    alignItems: 'center',
    borderRadius: Radii.pill,
    flex: 1,
    height: 40,
    justifyContent: 'center',
    minHeight: 40,
    minWidth: 0,
    paddingHorizontal: 8,
  },
  depositButton: {
    backgroundColor: Palette.primary,
  },
  depositButtonText: {
    color: Palette.textInverse,
    fontFamily: FontFamilies.medium,
    fontSize: 11,
    lineHeight: 14,
    textAlign: 'center',
  },
  payoutButton: {
    backgroundColor: Palette.surface,
    borderColor: Palette.primary,
    borderWidth: 1,
  },
  payoutButtonText: {
    color: Palette.primary,
    fontFamily: FontFamilies.medium,
    fontSize: 11,
    lineHeight: 14,
    textAlign: 'center',
  },
  disabledButton: {
    opacity: 0.55,
  },
  previewModal: {
    flex: 1,
    backgroundColor: Palette.surface,
  },
  previewHeader: {
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: Spacing.base,
    paddingBottom: 12,
  },
  previewTitle: {
    flex: 1,
    color: Palette.textPrimary,
    fontFamily: FontFamilies.semiBold,
    fontSize: 20,
    lineHeight: 28,
  },
  previewCloseButton: {
    alignItems: 'center',
    backgroundColor: Palette.surfaceMuted,
    borderRadius: Radii.pill,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  previewCloseText: {
    color: Palette.textPrimary,
    fontFamily: FontFamilies.regular,
    fontSize: 28,
    lineHeight: 32,
  },
  previewContent: {
    gap: 18,
    paddingHorizontal: Spacing.base,
    paddingBottom: Spacing.base,
  },
  previewPhotos: {
    gap: 10,
  },
  previewPhoto: {
    width: 248,
    height: 168,
    borderRadius: 14,
    backgroundColor: Palette.surfaceMuted,
  },
  previewSection: {
    gap: 8,
  },
  previewSectionTitle: {
    color: Palette.textPrimary,
    fontFamily: FontFamilies.semiBold,
    fontSize: 16,
    lineHeight: 23,
  },
  previewMeta: {
    color: Palette.primary,
    fontFamily: FontFamilies.semiBold,
    fontSize: 15,
    lineHeight: 21,
  },
  previewBodyText: {
    color: Palette.textSecondary,
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    lineHeight: 21,
  },
  previewCoordinate: {
    color: Palette.textSecondary,
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    lineHeight: 18,
  },
  previewAmenities: {
    flexWrap: 'wrap',
    gap: 8,
  },
  previewSafetyList: {
    gap: 6,
  },
  previewSafetyDetail: {
    color: Palette.textSecondary,
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    lineHeight: 18,
  },
  previewAmenity: {
    backgroundColor: Palette.surfaceMuted,
    borderRadius: Radii.pill,
    paddingHorizontal: 11,
    paddingVertical: 7,
  },
  previewAmenityText: {
    color: Palette.textPrimary,
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    lineHeight: 17,
  },
  emptyState: {
    alignItems: 'center',
    flexGrow: 1,
    gap: 12,
    justifyContent: 'center',
    paddingVertical: 36,
  },
  emptyStateWrap: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingBottom: 24,
    paddingTop: 16,
  },
  emptyStateContent: {
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    width: '100%',
  },
  emptyStateCopy: {
    alignItems: 'center',
    gap: 4,
    width: '100%',
  },
  emptyIconCircle: {
    alignItems: 'center',
    backgroundColor: '#EAF3EE',
    borderRadius: 14,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  emptyTitle: {
    color: Palette.textPrimary,
    fontFamily: FontFamilies.semiBold,
    fontSize: 18,
    lineHeight: 26,
  },
  emptySubtitle: {
    color: Palette.textSecondary,
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    lineHeight: 21,
    maxWidth: 280,
  },
  emptyRefreshButton: {
    alignItems: 'center',
    backgroundColor: ADMIN_CARD_BACKGROUND,
    borderColor: ADMIN_CARD_BORDER,
    borderRadius: 12,
    borderWidth: 1,
    justifyContent: 'center',
    minHeight: 40,
    paddingHorizontal: 20,
  },
  emptyRefreshContainer: {
    alignSelf: 'center',
    marginTop: 4,
  },
  emptyRefreshText: {
    color: ADMIN_FOREST_GREEN,
    fontFamily: FontFamilies.medium,
    fontSize: 13,
    lineHeight: 18,
  },
  errorText: {
    color: Palette.textPrimary,
    fontFamily: FontFamilies.medium,
    fontSize: 14,
    lineHeight: 20,
  },
  accessState: {
    alignItems: 'center',
    flex: 1,
    gap: 12,
    justifyContent: 'center',
    padding: Spacing.base,
  },
  accessTitle: {
    color: Palette.textPrimary,
    fontFamily: FontFamilies.semiBold,
    fontSize: 18,
    lineHeight: 26,
    textAlign: 'center',
  },
  accessMessage: {
    color: Palette.textSecondary,
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  backToProfileButton: {
    alignItems: 'center',
    backgroundColor: Palette.primary,
    borderRadius: 12,
    justifyContent: 'center',
    minHeight: 48,
    paddingHorizontal: 16,
  },
  backToProfileText: {
    color: Palette.textInverse,
    fontFamily: FontFamilies.medium,
    fontSize: 14,
    lineHeight: 20,
  },
  retryButton: {
    alignItems: 'center',
    backgroundColor: Palette.primary,
    borderRadius: 12,
    justifyContent: 'center',
    minHeight: 44,
    paddingHorizontal: 16,
  },
  retryButtonText: {
    color: Palette.textInverse,
    fontFamily: FontFamilies.medium,
    fontSize: 14,
    lineHeight: 20,
  },
});
