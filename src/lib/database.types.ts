export type ProfileRow = {
  id: string;
  full_name: string | null;
  date_of_birth: string | null;
  email: string | null;
  phone: string | null;
  whatsapp: string | null;
  role: string;
  verified: boolean;
  updated_at: string;
};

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
        Update: Partial<Omit<ProfileRow, 'id' | 'email' | 'verified'>>;
        Relationships: [];
      };
      listings: {
        Row: {
          id: string;
          owner_id: string;
          title: string;
          description: string;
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
          nightly_rate?: number;
          weekend_rate?: number;
          currency?: string;
          status?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['listings']['Insert']>;
        Relationships: [];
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
          status: string;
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
        };
        Update: Partial<
          Pick<
            Database['public']['Tables']['bookings']['Row'],
            'check_in' | 'check_out' | 'status'
          >
        >;
        Relationships: [];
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
    Views: { [_ in never]: never };
    Functions: {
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

