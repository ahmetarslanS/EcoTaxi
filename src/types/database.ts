export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      allowed_emails: {
        Row: {
          email: string;
          note: string | null;
          role: Database['public']['Enums']['user_role'];
          university_id: number;
        };
        Insert: {
          email: string;
          note?: string | null;
          role: Database['public']['Enums']['user_role'];
          university_id: number;
        };
        Update: {
          email?: string;
          note?: string | null;
          role?: Database['public']['Enums']['user_role'];
          university_id?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'allowed_emails_university_id_fkey';
            columns: ['university_id'];
            isOneToOne: false;
            referencedRelation: 'universities';
            referencedColumns: ['id'];
          },
        ];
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
          kind: Database['public']['Enums']['message_kind'];
          ride_id: string;
          sender_id: string;
        };
        Insert: {
          body: string;
          created_at?: string;
          id?: never;
          kind?: Database['public']['Enums']['message_kind'];
          ride_id: string;
          sender_id: string;
        };
        Update: {
          body?: string;
          created_at?: string;
          id?: never;
          kind?: Database['public']['Enums']['message_kind'];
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
      notifications: {
        Row: {
          body: string;
          created_at: string;
          data: NonNullable<Json>;
          id: number;
          kind: string;
          pushed_at: string | null;
          read_at: string | null;
          ride_id: string | null;
          title: string;
          user_id: string;
        };
        Insert: {
          body: string;
          created_at?: string;
          data?: NonNullable<Json>;
          id?: never;
          kind: string;
          pushed_at?: string | null;
          read_at?: string | null;
          ride_id?: string | null;
          title: string;
          user_id: string;
        };
        Update: {
          body?: string;
          created_at?: string;
          data?: NonNullable<Json>;
          id?: never;
          kind?: string;
          pushed_at?: string | null;
          read_at?: string | null;
          ride_id?: string | null;
          title?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'notifications_ride_id_fkey';
            columns: ['ride_id'];
            isOneToOne: false;
            referencedRelation: 'rides';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'notifications_user_id_fkey';
            columns: ['user_id'];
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
          latitude: number | null;
          location: unknown;
          longitude: number | null;
          name: string;
          sort_order: number;
          university_id: number;
        };
        Insert: {
          district?: string | null;
          id?: never;
          is_campus?: boolean;
          latitude?: never;
          location: unknown;
          longitude?: never;
          name: string;
          sort_order?: number;
          university_id: number;
        };
        Update: {
          district?: string | null;
          id?: never;
          is_campus?: boolean;
          latitude?: never;
          location?: unknown;
          longitude?: never;
          name?: string;
          sort_order?: number;
          university_id?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'places_university_id_fkey';
            columns: ['university_id'];
            isOneToOne: false;
            referencedRelation: 'universities';
            referencedColumns: ['id'];
          },
        ];
      };
      profiles: {
        Row: {
          avatar_url: string | null;
          created_at: string;
          full_name: string;
          gender: Database['public']['Enums']['gender'] | null;
          id: string;
          is_suspended: boolean;
          locale: string;
          phone: string | null;
          rating_avg: number;
          rating_count: number;
          role: Database['public']['Enums']['user_role'];
          terms_accepted_at: string | null;
          terms_version: string | null;
          university_id: number;
        };
        Insert: {
          avatar_url?: string | null;
          created_at?: string;
          full_name: string;
          gender?: Database['public']['Enums']['gender'] | null;
          id: string;
          is_suspended?: boolean;
          locale?: string;
          phone?: string | null;
          rating_avg?: number;
          rating_count?: number;
          role: Database['public']['Enums']['user_role'];
          terms_accepted_at?: string | null;
          terms_version?: string | null;
          university_id: number;
        };
        Update: {
          avatar_url?: string | null;
          created_at?: string;
          full_name?: string;
          gender?: Database['public']['Enums']['gender'] | null;
          id?: string;
          is_suspended?: boolean;
          locale?: string;
          phone?: string | null;
          rating_avg?: number;
          rating_count?: number;
          role?: Database['public']['Enums']['user_role'];
          terms_accepted_at?: string | null;
          terms_version?: string | null;
          university_id?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'profiles_university_id_fkey';
            columns: ['university_id'];
            isOneToOne: false;
            referencedRelation: 'universities';
            referencedColumns: ['id'];
          },
        ];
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
          status: Database['public']['Enums']['report_status'];
        };
        Insert: {
          created_at?: string;
          id?: never;
          message_id?: number | null;
          reason: string;
          reported_user_id?: string | null;
          reporter_id: string;
          ride_id?: string | null;
          status?: Database['public']['Enums']['report_status'];
        };
        Update: {
          created_at?: string;
          id?: never;
          message_id?: number | null;
          reason?: string;
          reported_user_id?: string | null;
          reporter_id?: string;
          ride_id?: string | null;
          status?: Database['public']['Enums']['report_status'];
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
          last_read_at: string;
          ride_id: string;
          status: Database['public']['Enums']['member_status'];
          updated_at: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          is_creator?: boolean;
          last_read_at?: string;
          ride_id: string;
          status?: Database['public']['Enums']['member_status'];
          updated_at?: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          is_creator?: boolean;
          last_read_at?: string;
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
      ride_series: {
        Row: {
          active: boolean;
          capacity: number;
          created_at: string;
          creator_id: string;
          departure_time: string;
          destination: unknown;
          destination_name: string;
          direction: Database['public']['Enums']['ride_direction'];
          ends_on: string;
          estimated_fare: number | null;
          id: string;
          notes: string | null;
          origin: unknown;
          origin_name: string;
          starts_on: string;
          type: Database['public']['Enums']['ride_type'];
          university_id: number;
          weekdays: number[];
          women_only: boolean;
        };
        Insert: {
          active?: boolean;
          capacity: number;
          created_at?: string;
          creator_id: string;
          departure_time: string;
          destination: unknown;
          destination_name: string;
          direction: Database['public']['Enums']['ride_direction'];
          ends_on: string;
          estimated_fare?: number | null;
          id?: string;
          notes?: string | null;
          origin: unknown;
          origin_name: string;
          starts_on: string;
          type: Database['public']['Enums']['ride_type'];
          university_id: number;
          weekdays: number[];
          women_only?: boolean;
        };
        Update: {
          active?: boolean;
          capacity?: number;
          created_at?: string;
          creator_id?: string;
          departure_time?: string;
          destination?: unknown;
          destination_name?: string;
          direction?: Database['public']['Enums']['ride_direction'];
          ends_on?: string;
          estimated_fare?: number | null;
          id?: string;
          notes?: string | null;
          origin?: unknown;
          origin_name?: string;
          starts_on?: string;
          type?: Database['public']['Enums']['ride_type'];
          university_id?: number;
          weekdays?: number[];
          women_only?: boolean;
        };
        Relationships: [
          {
            foreignKeyName: 'ride_series_creator_id_fkey';
            columns: ['creator_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'ride_series_university_id_fkey';
            columns: ['university_id'];
            isOneToOne: false;
            referencedRelation: 'universities';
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
          reminder_sent_at: string | null;
          seats_taken: number;
          series_id: string | null;
          status: Database['public']['Enums']['ride_status'];
          type: Database['public']['Enums']['ride_type'];
          university_id: number;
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
          reminder_sent_at?: string | null;
          seats_taken?: number;
          series_id?: string | null;
          status?: Database['public']['Enums']['ride_status'];
          type?: Database['public']['Enums']['ride_type'];
          university_id: number;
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
          reminder_sent_at?: string | null;
          seats_taken?: number;
          series_id?: string | null;
          status?: Database['public']['Enums']['ride_status'];
          type?: Database['public']['Enums']['ride_type'];
          university_id?: number;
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
          {
            foreignKeyName: 'rides_series_id_fkey';
            columns: ['series_id'];
            isOneToOne: false;
            referencedRelation: 'ride_series';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'rides_university_id_fkey';
            columns: ['university_id'];
            isOneToOne: false;
            referencedRelation: 'universities';
            referencedColumns: ['id'];
          },
        ];
      };
      universities: {
        Row: {
          campus_name: string;
          city: string;
          id: number;
          is_active: boolean;
          name: string;
          short_name: string;
          slug: string;
          timezone: string;
        };
        Insert: {
          campus_name: string;
          city: string;
          id?: never;
          is_active?: boolean;
          name: string;
          short_name: string;
          slug: string;
          timezone?: string;
        };
        Update: {
          campus_name?: string;
          city?: string;
          id?: never;
          is_active?: boolean;
          name?: string;
          short_name?: string;
          slug?: string;
          timezone?: string;
        };
        Relationships: [];
      };
      university_domains: {
        Row: {
          domain: string;
          role: Database['public']['Enums']['user_role'];
          university_id: number;
        };
        Insert: {
          domain: string;
          role: Database['public']['Enums']['user_role'];
          university_id: number;
        };
        Update: {
          domain?: string;
          role?: Database['public']['Enums']['user_role'];
          university_id?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'university_domains_university_id_fkey';
            columns: ['university_id'];
            isOneToOne: false;
            referencedRelation: 'universities';
            referencedColumns: ['id'];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      create_ride: {
        Args: {
          p_capacity: number;
          p_departure_at: string;
          p_destination_lat: number;
          p_destination_lng: number;
          p_destination_name: string;
          p_direction: Database['public']['Enums']['ride_direction'];
          p_estimated_fare?: number;
          p_notes?: string;
          p_origin_lat: number;
          p_origin_lng: number;
          p_origin_name: string;
          p_repeat_until?: string;
          p_repeat_weekdays?: number[];
          p_type: Database['public']['Enums']['ride_type'];
          p_women_only?: boolean;
        };
        Returns: string;
      };
      delete_my_account: { Args: Record<PropertyKey, never>; Returns: undefined };
      impact_constants: {
        Args: Record<PropertyKey, never>;
        Returns: {
          co2_kg_per_km: number;
          road_factor: number;
        }[];
      };
      is_ride_creator: { Args: { p_ride_id: string; p_user_id?: string }; Returns: boolean };
      is_ride_member: { Args: { p_ride_id: string; p_user_id?: string }; Returns: boolean };
      mark_ride_read: { Args: { p_ride_id: string }; Returns: undefined };
      materialize_ride_series: { Args: { p_horizon_days?: number; p_series_id?: string }; Returns: number };
      my_gender: { Args: Record<PropertyKey, never>; Returns: Database['public']['Enums']['gender'] };
      my_impact: {
        Args: Record<PropertyKey, never>;
        Returns: {
          co2_saved_kg: number;
          distance_km: number;
          money_saved: number;
          rides_shared: number;
        }[];
      };
      my_profile: {
        Args: Record<PropertyKey, never>;
        Returns: {
          avatar_url: string | null;
          created_at: string;
          full_name: string;
          gender: Database['public']['Enums']['gender'] | null;
          id: string;
          is_suspended: boolean;
          locale: string;
          phone: string | null;
          rating_avg: number;
          rating_count: number;
          role: Database['public']['Enums']['user_role'];
          terms_accepted_at: string | null;
          terms_version: string | null;
          university_id: number;
        }[];
        SetofOptions: {
          from: '*';
          to: 'profiles';
          isOneToOne: false;
          isSetofReturn: true;
        };
      };
      my_university_id: { Args: Record<PropertyKey, never>; Returns: number };
      my_unread_counts: {
        Args: Record<PropertyKey, never>;
        Returns: {
          ride_id: string;
          unread: number;
        }[];
      };
      notify: {
        Args: { p_actor: string; p_kind: string; p_ride: string; p_text?: string; p_user: string };
        Returns: undefined;
      };
      register_push_token: { Args: { p_platform: string; p_token: string }; Returns: undefined };
      resolve_email: {
        Args: { p_email: string };
        Returns: {
          role: Database['public']['Enums']['user_role'];
          university_id: number;
        }[];
      };
      ride_contacts: {
        Args: { p_ride_id: string };
        Returns: {
          phone: string;
          user_id: string;
        }[];
      };
      run_ride_maintenance: { Args: Record<PropertyKey, never>; Returns: undefined };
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
          destination_distance_m: number;
          id: string;
          origin_distance_m: number;
        }[];
      };
      send_ride_reminders: { Args: Record<PropertyKey, never>; Returns: undefined };
      university_impact: {
        Args: { p_since?: string };
        Returns: {
          co2_saved_kg: number;
          people: number;
          rides_shared: number;
        }[];
      };
    };
    Enums: {
      gender: 'female' | 'male' | 'undisclosed';
      member_status: 'pending' | 'accepted' | 'rejected' | 'left';
      message_kind: 'user' | 'system';
      report_status: 'open' | 'reviewed' | 'actioned';
      ride_direction: 'to_campus' | 'from_campus';
      ride_status: 'open' | 'full' | 'completed' | 'cancelled' | 'expired';
      ride_type: 'taxi_share' | 'carpool';
      user_role: 'student' | 'staff' | 'alumni';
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
      gender: ['female', 'male', 'undisclosed'],
      member_status: ['pending', 'accepted', 'rejected', 'left'],
      message_kind: ['user', 'system'],
      report_status: ['open', 'reviewed', 'actioned'],
      ride_direction: ['to_campus', 'from_campus'],
      ride_status: ['open', 'full', 'completed', 'cancelled', 'expired'],
      ride_type: ['taxi_share', 'carpool'],
      user_role: ['student', 'staff', 'alumni'],
    },
  },
} as const;
