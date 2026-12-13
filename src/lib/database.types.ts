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
          adults?: number;
          children?: number;
          infants?: number;
        };
        Update: Partial<
          Pick<
            Database['public']['Tables']['bookings']['Row'],
            'check_in' | 'check_out' | 'status'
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
export type SavedListingRow = Database['public']['Tables']['saved_listings']['Row'];

