export type ProfileRow = {
  id: string;
  full_name: string | null;
  date_of_birth: string | null;
  email: string | null;
  phone: string | null;
  whatsapp: string | null;
  role: string;
  is_admin: boolean;
  verified: boolean;
  updated_at: string;
};

export type NotificationType =
  | 'booking_request'
  | 'booking_confirmed'
  | 'booking_declined'
  | 'listing_approved';

export type ListingSourceLanguage = 'en' | 'ar';
export type ListingTranslationStatus = 'pending' | 'auto' | 'reviewed' | 'failed';

export interface ListingSafetyChecklist {
  outdoorCameras: boolean;
  outdoorCameraDetails: string;
  noiseMonitor: boolean;
  weapons: boolean;
}

export type StandardRulesValue =
  | string[]
  | Record<string, unknown>
  | string
  | null;

export interface Database {
  __InternalSupabase: {
    PostgrestVersion: '12';
  };
  public: {
    Tables: {
      profiles: {
        Row: ProfileRow;
        Insert: {
          id: string;
          full_name?: string | null;
          date_of_birth?: string | null;
          email?: string | null;
          phone?: string | null;
          whatsapp?: string | null;
          role?: string;
        };
        Update: Partial<
          Omit<ProfileRow, 'id' | 'email' | 'is_admin' | 'verified'>
        >;
        Relationships: [];
      };
      listings: {
        Row: {
          id: string;
          owner_id: string;
          title: string;
          description: string;
          source_lang?: ListingSourceLanguage | null;
          source_hash?: string | null;
          title_en?: string | null;
          title_ar?: string | null;
          description_en?: string | null;
          description_ar?: string | null;
          translation_status?: ListingTranslationStatus | null;
          neighborhood: string | null;
          address: string | null;
          latitude: number | null;
          longitude: number | null;
          property_type: string;
          bedrooms: number;
          beds: number;
          bathrooms: number;
          max_guests: number;
          amenities: string[];
          images: string[];
          photo_categories: Record<string, string | string[]>;
          safety: ListingSafetyChecklist;
          standard_rules: StandardRulesValue;
          nightly_rate: number;
          weekend_rate: number;
          currency: string;
          status: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          owner_id: string;
          title: string;
          description?: string;
          source_lang?: ListingSourceLanguage | null;
          source_hash?: string | null;
          title_en?: string | null;
          title_ar?: string | null;
          description_en?: string | null;
          description_ar?: string | null;
          translation_status?: ListingTranslationStatus;
          neighborhood?: string | null;
          address?: string | null;
          latitude?: number | null;
          longitude?: number | null;
          property_type?: string;
          bedrooms?: number;
          beds?: number;
          bathrooms?: number;
          max_guests?: number;
          amenities?: string[];
          images?: string[];
          photo_categories?: Record<string, string | string[]>;
          safety?: ListingSafetyChecklist;
          standard_rules?: StandardRulesValue;
          nightly_rate?: number;
          weekend_rate?: number;
          currency?: string;
          status?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['listings']['Insert']>;
        Relationships: [
          {
            foreignKeyName: 'listings_owner_id_fkey';
            columns: ['owner_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      saved_listings: {
        Row: {
          user_id: string;
          listing_id: string;
          created_at: string;
        };
        Insert: {
          user_id: string;
          listing_id: string;
        };
        Update: never;
        Relationships: [
          {
            foreignKeyName: 'saved_listings_listing_id_fkey';
            columns: ['listing_id'];
            isOneToOne: false;
            referencedRelation: 'listings';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'saved_listings_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      bookings: {
        Row: {
          id: string;
          listing_id: string;
          guest_id: string;
          host_id: string;
          check_in: string;
          check_out: string;
          total_amount: number;
          adults: number;
          children: number;
          infants: number;
          guest_name: string | null;
          guest_phone: string | null;
          guest_email: string | null;
          status: string;
          deposit_status: string;
          host_payout_status: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          listing_id: string;
          guest_id: string;
          host_id: string;
          check_in: string;
          check_out: string;
          total_amount?: number;
          adults?: number;
          children?: number;
          infants?: number;
          guest_name?: string | null;
          guest_phone?: string | null;
          guest_email?: string | null;
        };
        Update: Partial<
          Pick<
            Database['public']['Tables']['bookings']['Row'],
            | 'check_in'
            | 'check_out'
            | 'status'
            | 'deposit_status'
            | 'host_payout_status'
          >
        >;
        Relationships: [
          {
            foreignKeyName: 'bookings_listing_id_fkey';
            columns: ['listing_id'];
            isOneToOne: false;
            referencedRelation: 'listings';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'bookings_guest_id_fkey';
            columns: ['guest_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'bookings_host_id_fkey';
            columns: ['host_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      notifications: {
        Row: {
          id: string;
          user_id: string;
          booking_id: string | null;
          listing_id: string | null;
          type: NotificationType;
          title: string;
          body: string;
          is_read: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          booking_id?: string | null;
          listing_id?: string | null;
          type: NotificationType;
          title: string;
          body: string;
          is_read?: boolean;
          created_at?: string;
        };
        Update: {
          is_read?: boolean;
        };
        Relationships: [
          {
            foreignKeyName: 'notifications_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'notifications_booking_id_fkey';
            columns: ['booking_id'];
            isOneToOne: false;
            referencedRelation: 'bookings';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'notifications_listing_id_fkey';
            columns: ['listing_id'];
            isOneToOne: false;
            referencedRelation: 'listings';
            referencedColumns: ['id'];
          },
        ];
      };
      push_tokens: {
        Row: {
          id: string;
          user_id: string;
          expo_push_token: string;
          platform: 'ios' | 'android';
          language: 'en' | 'ar';
          enabled: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          expo_push_token: string;
          platform: 'ios' | 'android';
          language?: 'en' | 'ar';
          enabled?: boolean;
          created_at?: string;
        };
        Update: Partial<
          Pick<
            Database['public']['Tables']['push_tokens']['Row'],
            'expo_push_token' | 'platform' | 'language' | 'enabled'
          >
        >;
        Relationships: [
          {
            foreignKeyName: 'push_tokens_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      notification_preferences: {
        Row: {
          user_id: string;
          booking_requests_enabled: boolean;
          booking_updates_enabled: boolean;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          booking_requests_enabled?: boolean;
          booking_updates_enabled?: boolean;
          updated_at?: string;
        };
        Update: Partial<
          Pick<
            Database['public']['Tables']['notification_preferences']['Row'],
            'booking_requests_enabled' | 'booking_updates_enabled' | 'updated_at'
          >
        >;
        Relationships: [
          {
            foreignKeyName: 'notification_preferences_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: true;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      listing_access_details: {
        Row: {
          listing_id: string;
          check_in_instructions: string;
          check_out_instructions: string;
          updated_at: string;
        };
        Insert: {
          listing_id: string;
          check_in_instructions?: string;
          check_out_instructions?: string;
          updated_at?: string;
        };
        Update: Partial<
          Database['public']['Tables']['listing_access_details']['Insert']
        >;
        Relationships: [
          {
            foreignKeyName: 'listing_access_details_listing_id_fkey';
            columns: ['listing_id'];
            isOneToOne: true;
            referencedRelation: 'listings';
            referencedColumns: ['id'];
          },
        ];
      };
      reviews: {
        Row: {
          id: string;
          listing_id: string;
          booking_id: string;
          reviewer_id: string;
          rating: number;
          comment: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          listing_id: string;
          booking_id: string;
          reviewer_id: string;
          rating: number;
          comment?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<
          Pick<
            Database['public']['Tables']['reviews']['Row'],
            'rating' | 'comment' | 'updated_at'
          >
        >;
        Relationships: [];
      };
    };
    Views: {
      host_booking_requests: {
        Row: {
          id: string;
          host_id: string;
          listing_id: string;
          guest_name: string | null;
          guest_phone: string | null;
          guest_email: string | null;
          check_in: string;
          check_out: string;
          total_amount: number;
          adults: number;
          children: number;
          infants: number;
          status: string;
          deposit_status: string;
          host_payout_status: string;
          created_at: string;
          listing_title: string | null;
          neighborhood: string | null;
          currency: string | null;
        };
        Relationships: [];
      };
    };
    Functions: {
      create_booking_request: {
        Args: {
          p_listing_id: string;
          p_check_in: string;
          p_check_out: string;
          p_total_amount: number;
          p_adults: number;
          p_children: number;
          p_infants: number;
          p_guest_name: string;
          p_guest_phone: string;
          p_guest_email: string;
        };
        Returns: string;
      };
      delete_user_account: {
        Args: Record<PropertyKey, never>;
        Returns: undefined;
      };
    };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
}

export type ListingRow = Database['public']['Tables']['listings']['Row'];
export type SavedListingRow = Database['public']['Tables']['saved_listings']['Row'];

