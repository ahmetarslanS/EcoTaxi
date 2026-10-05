export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      allowed_email_domains: {
        Row: {
          domain: string;
          role: Database['public']['Enums']['user_role'];
        };
        Insert: {
          domain: string;
          role: Database['public']['Enums']['user_role'];
        };
        Update: {
          domain?: string;
          role?: Database['public']['Enums']['user_role'];
        };
        Relationships: [];
      };
      blocks: {
        Row: {
          blocked_id: string;
          blocker_id: string;
          created_at: string;
        };
        Insert: {
          blocked_id: string;
          blocker_id: string;
          created_at?: string;
        };
        Update: {
          blocked_id?: string;
          blocker_id?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'blocks_blocked_id_fkey';
            columns: ['blocked_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'blocks_blocker_id_fkey';
            columns: ['blocker_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      messages: {
        Row: {
          body: string;
          created_at: string;
          id: number;
          ride_id: string;
          sender_id: string;
        };
        Insert: {
          body: string;
          created_at?: string;
          id?: never;
          ride_id: string;
          sender_id: string;
        };
        Update: {
          body?: string;
          created_at?: string;
          id?: never;
          ride_id?: string;
          sender_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'messages_ride_id_fkey';
            columns: ['ride_id'];
            isOneToOne: false;
            referencedRelation: 'rides';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'messages_sender_id_fkey';
            columns: ['sender_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      places: {
        Row: {
          district: string | null;
          id: number;
          is_campus: boolean;
          location: unknown;
          name: string;
        };
        Insert: {
          district?: string | null;
          id?: never;
          is_campus?: boolean;
          location: unknown;
          name: string;
        };
        Update: {
          district?: string | null;
          id?: never;
          is_campus?: boolean;
          location?: unknown;
          name?: string;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          avatar_url: string | null;
          created_at: string;
          full_name: string;
          id: string;
          phone: string | null;
          rating_avg: number;
          rating_count: number;
          rides_completed: number;
          role: Database['public']['Enums']['user_role'];
        };
        Insert: {
          avatar_url?: string | null;
          created_at?: string;
          full_name: string;
          id: string;
          phone?: string | null;
          rating_avg?: number;
          rating_count?: number;
          rides_completed?: number;
          role: Database['public']['Enums']['user_role'];
        };
        Update: {
          avatar_url?: string | null;
          created_at?: string;
          full_name?: string;
          id?: string;
          phone?: string | null;
          rating_avg?: number;
          rating_count?: number;
          rides_completed?: number;
          role?: Database['public']['Enums']['user_role'];
        };
        Relationships: [];
      };
      push_tokens: {
        Row: {
          platform: string;
          token: string;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          platform: string;
          token: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          platform?: string;
          token?: string;
          updated_at?: string;
          user_id?: string;
        };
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
      ratings: {
        Row: {
          comment: string | null;
          created_at: string;
          id: number;
          ratee_id: string;
          rater_id: string;
          ride_id: string;
          score: number;
        };
        Insert: {
          comment?: string | null;
          created_at?: string;
          id?: never;
          ratee_id: string;
          rater_id: string;
          ride_id: string;
          score: number;
        };
        Update: {
          comment?: string | null;
          created_at?: string;
          id?: never;
          ratee_id?: string;
          rater_id?: string;
          ride_id?: string;
          score?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'ratings_ratee_id_fkey';
            columns: ['ratee_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'ratings_rater_id_fkey';
            columns: ['rater_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'ratings_ride_id_fkey';
            columns: ['ride_id'];
            isOneToOne: false;
            referencedRelation: 'rides';
            referencedColumns: ['id'];
          },
        ];
      };
      reports: {
        Row: {
          created_at: string;
          id: number;
          message_id: number | null;
          reason: string;
          reported_user_id: string | null;
          reporter_id: string;
          ride_id: string | null;
        };
        Insert: {
          created_at?: string;
          id?: never;
          message_id?: number | null;
          reason: string;
          reported_user_id?: string | null;
          reporter_id: string;
          ride_id?: string | null;
        };
        Update: {
          created_at?: string;
          id?: never;
          message_id?: number | null;
          reason?: string;
          reported_user_id?: string | null;
          reporter_id?: string;
          ride_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'reports_message_id_fkey';
            columns: ['message_id'];
            isOneToOne: false;
            referencedRelation: 'messages';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'reports_reported_user_id_fkey';
            columns: ['reported_user_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'reports_reporter_id_fkey';
            columns: ['reporter_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'reports_ride_id_fkey';
            columns: ['ride_id'];
            isOneToOne: false;
            referencedRelation: 'rides';
            referencedColumns: ['id'];
          },
        ];
      };
      ride_members: {
        Row: {
          created_at: string;
          is_creator: boolean;
          ride_id: string;
          status: Database['public']['Enums']['member_status'];
          updated_at: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          is_creator?: boolean;
          ride_id: string;
          status?: Database['public']['Enums']['member_status'];
          updated_at?: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          is_creator?: boolean;
          ride_id?: string;
          status?: Database['public']['Enums']['member_status'];
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'ride_members_ride_id_fkey';
            columns: ['ride_id'];
            isOneToOne: false;
            referencedRelation: 'rides';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'ride_members_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      rides: {
        Row: {
          capacity: number;
          created_at: string;
          creator_id: string;
          departure_at: string;
          destination: unknown;
          destination_name: string;
          direction: Database['public']['Enums']['ride_direction'];
          estimated_fare: number | null;
          id: string;
          notes: string | null;
          origin: unknown;
          origin_name: string;
          status: Database['public']['Enums']['ride_status'];
          type: Database['public']['Enums']['ride_type'];
          updated_at: string;
          women_only: boolean;
        };
        Insert: {
          capacity: number;
          created_at?: string;
          creator_id: string;
          departure_at: string;
          destination: unknown;
          destination_name: string;
          direction: Database['public']['Enums']['ride_direction'];
          estimated_fare?: number | null;
          id?: string;
          notes?: string | null;
          origin: unknown;
          origin_name: string;
          status?: Database['public']['Enums']['ride_status'];
          type?: Database['public']['Enums']['ride_type'];
          updated_at?: string;
          women_only?: boolean;
        };
        Update: {
          capacity?: number;
          created_at?: string;
          creator_id?: string;
          departure_at?: string;
          destination?: unknown;
          destination_name?: string;
          direction?: Database['public']['Enums']['ride_direction'];
          estimated_fare?: number | null;
          id?: string;
          notes?: string | null;
          origin?: unknown;
          origin_name?: string;
          status?: Database['public']['Enums']['ride_status'];
          type?: Database['public']['Enums']['ride_type'];
          updated_at?: string;
          women_only?: boolean;
        };
        Relationships: [
          {
            foreignKeyName: 'rides_creator_id_fkey';
            columns: ['creator_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      daitch_mokotoff: { Args: { '': string }; Returns: string[] };
      delete_my_account: { Args: Record<PropertyKey, never>; Returns: undefined };
      dmetaphone: { Args: { '': string }; Returns: string };
      dmetaphone_alt: { Args: { '': string }; Returns: string };
      is_ride_creator: { Args: { p_ride_id: string; p_user_id?: string }; Returns: boolean };
      is_ride_member: { Args: { p_ride_id: string; p_user_id?: string }; Returns: boolean };
      search_rides: {
        Args: {
          p_dest_lat: number;
          p_dest_lng: number;
          p_from?: string;
          p_origin_lat: number;
          p_origin_lng: number;
          p_radius_m?: number;
          p_to?: string;
        };
        Returns: {
          capacity: number;
          creator_id: string;
          departure_at: string;
          destination_distance_m: number;
          destination_name: string;
          direction: Database['public']['Enums']['ride_direction'];
          estimated_fare: number;
          id: string;
          origin_distance_m: number;
          origin_name: string;
          seats_taken: number;
          status: Database['public']['Enums']['ride_status'];
          type: Database['public']['Enums']['ride_type'];
          women_only: boolean;
        }[];
      };
      soundex: { Args: { '': string }; Returns: string };
      text_soundex: { Args: { '': string }; Returns: string };
    };
    Enums: {
      member_status: 'pending' | 'accepted' | 'rejected' | 'left';
      ride_direction: 'to_campus' | 'from_campus' | 'other';
      ride_status: 'open' | 'full' | 'completed' | 'cancelled';
      ride_type: 'taxi_share' | 'carpool';
      user_role: 'student' | 'staff';
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, 'public'>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    keyof (DefaultSchema['Tables'] & DefaultSchema['Views']) | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    ? (DefaultSchema['Tables'] & DefaultSchema['Views'])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema['Enums'] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums']
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums'][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema['Enums']
    ? DefaultSchema['Enums'][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema['CompositeTypes'] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes']
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes'][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema['CompositeTypes']
    ? DefaultSchema['CompositeTypes'][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      member_status: ['pending', 'accepted', 'rejected', 'left'],
      ride_direction: ['to_campus', 'from_campus', 'other'],
      ride_status: ['open', 'full', 'completed', 'cancelled'],
      ride_type: ['taxi_share', 'carpool'],
      user_role: ['student', 'staff'],
    },
  },
} as const;
