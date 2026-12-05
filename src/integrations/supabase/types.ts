export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      activities: {
        Row: {
          capacity: number | null
          category: string
          confirmed_count: number
          created_at: string
          currency: string
          description: string
          duration_minutes: number | null
          group_name: string
          id: string
          image_key: string
          image_url: string | null
          location_id: string | null
          max_age: number
          min_age: number
          neighborhood: string
          partner_id: string | null
          price_amount: number | null
          price_includes: string
          price_type: string
          price_verification_status: string
          price_verified_at: string | null
          published: boolean
          starts_at: string | null
          status: string
          supervision: string
          title: string
        }
        ComputedFields: never
        Insert: {
          capacity?: number | null
          category: string
          confirmed_count?: number
          created_at?: string
          currency?: string
          description: string
          duration_minutes?: number | null
          group_name: string
          id?: string
          image_key?: string
          image_url?: string | null
          location_id?: string | null
          max_age?: number
          min_age?: number
          neighborhood?: string
          partner_id?: string | null
          price_amount?: number | null
          price_includes?: string
          price_type?: string
          price_verification_status?: string
          price_verified_at?: string | null
          published?: boolean
          starts_at?: string | null
          status?: string
          supervision?: string
          title: string
        }
        Update: {
          capacity?: number | null
          category?: string
          confirmed_count?: number
          created_at?: string
          currency?: string
          description?: string
          duration_minutes?: number | null
          group_name?: string
          id?: string
          image_key?: string
          image_url?: string | null
          location_id?: string | null
          max_age?: number
          min_age?: number
          neighborhood?: string
          partner_id?: string | null
          price_amount?: number | null
          price_includes?: string
          price_type?: string
          price_verification_status?: string
          price_verified_at?: string | null
          published?: boolean
          starts_at?: string | null
          status?: string
          supervision?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "activities_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "activity_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activities_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "activity_partners"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activities_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "public_activity_partners"
            referencedColumns: ["id"]
          },
        ]
      }
      activity_locations: {
        Row: {
          address: string
          id: string
          latitude: number | null
          longitude: number | null
          partner_id: string | null
          verified: boolean
        }
        ComputedFields: never
        Insert: {
          address: string
          id?: string
          latitude?: number | null
          longitude?: number | null
          partner_id?: string | null
          verified?: boolean
        }
        Update: {
          address?: string
          id?: string
          latitude?: number | null
          longitude?: number | null
          partner_id?: string | null
          verified?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "activity_locations_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "activity_partners"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activity_locations_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "public_activity_partners"
            referencedColumns: ["id"]
          },
        ]
      }
      activity_partners: {
        Row: {
          authorized_contact: string | null
          id: string
          name: string
          neighborhood: string
          verification_status: string
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          authorized_contact?: string | null
          id?: string
          name: string
          neighborhood: string
          verification_status?: string
          verified_at?: string | null
        }
        Update: {
          authorized_contact?: string | null
          id?: string
          name?: string
          neighborhood?: string
          verification_status?: string
          verified_at?: string | null
        }
        Relationships: []
      }
      activity_registrations: {
        Row: {
          activity_id: string
          created_at: string
          guardian_consent: boolean
          guardian_contact: string
          guardian_verified: boolean
          id: string
          participant_age: number
          participant_name: string
          status: string
          transportation_needed: boolean
          user_id: string
        }
        ComputedFields: never
        Insert: {
          activity_id: string
          created_at?: string
          guardian_consent: boolean
          guardian_contact: string
          guardian_verified?: boolean
          id?: string
          participant_age: number
          participant_name: string
          status?: string
          transportation_needed?: boolean
          user_id: string
        }
        Update: {
          activity_id?: string
          created_at?: string
          guardian_consent?: boolean
          guardian_contact?: string
          guardian_verified?: boolean
          id?: string
          participant_age?: number
          participant_name?: string
          status?: string
          transportation_needed?: boolean
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "activity_registrations_activity_id_fkey"
            columns: ["activity_id"]
            isOneToOne: false
            referencedRelation: "activities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activity_registrations_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      challenge_reflections: {
        Row: {
          challenge_id: string
          created_at: string
          id: string
          reflection: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          challenge_id: string
          created_at?: string
          id?: string
          reflection: string
          user_id: string
        }
        Update: {
          challenge_id?: string
          created_at?: string
          id?: string
          reflection?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "challenge_reflections_challenge_id_fkey"
            columns: ["challenge_id"]
            isOneToOne: false
            referencedRelation: "online_challenges"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "challenge_reflections_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      educational_articles: {
        Row: {
          body: string
          id: string
          published: boolean
          read_minutes: number
          title: string
        }
        ComputedFields: never
        Insert: {
          body: string
          id: string
          published?: boolean
          read_minutes?: number
          title: string
        }
        Update: {
          body?: string
          id?: string
          published?: boolean
          read_minutes?: number
          title?: string
        }
        Relationships: []
      }
      event_registrations: {
        Row: {
          created_at: string
          event_id: string
          guardian_consent: boolean
          guardian_contact: string
          guardian_verified: boolean
          id: string
          participant_age: number
          participant_name: string
          status: string
          transportation_needed: boolean
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_id: string
          guardian_consent: boolean
          guardian_contact: string
          guardian_verified?: boolean
          id?: string
          participant_age: number
          participant_name: string
          status?: string
          transportation_needed?: boolean
          user_id: string
        }
        Update: {
          created_at?: string
          event_id?: string
          guardian_consent?: boolean
          guardian_contact?: string
          guardian_verified?: boolean
          id?: string
          participant_age?: number
          participant_name?: string
          status?: string
          transportation_needed?: boolean
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_registrations_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_registrations_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          capacity: number | null
          confirmed_count: number
          created_at: string
          description: string
          id: string
          image_key: string
          image_url: string | null
          is_demo: boolean
          max_age: number
          min_age: number
          neighborhood: string
          price_amount: number | null
          published: boolean
          starts_at: string | null
          status: string
          title: string
        }
        ComputedFields: never
        Insert: {
          capacity?: number | null
          confirmed_count?: number
          created_at?: string
          description: string
          id?: string
          image_key?: string
          image_url?: string | null
          is_demo?: boolean
          max_age?: number
          min_age?: number
          neighborhood?: string
          price_amount?: number | null
          published?: boolean
          starts_at?: string | null
          status?: string
          title: string
        }
        Update: {
          capacity?: number | null
          confirmed_count?: number
          created_at?: string
          description?: string
          id?: string
          image_key?: string
          image_url?: string | null
          is_demo?: boolean
          max_age?: number
          min_age?: number
          neighborhood?: string
          price_amount?: number | null
          published?: boolean
          starts_at?: string | null
          status?: string
          title?: string
        }
        Relationships: []
      }
      online_challenges: {
        Row: {
          description: string
          duration_seconds: number | null
          id: string
          published: boolean
          title: string
        }
        ComputedFields: never
        Insert: {
          description: string
          duration_seconds?: number | null
          id: string
          published?: boolean
          title: string
        }
        Update: {
          description?: string
          duration_seconds?: number | null
          id?: string
          published?: boolean
          title?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          account_type: string
          age: number | null
          created_at: string
          full_name: string
          id: string
        }
        ComputedFields: never
        Insert: {
          account_type?: string
          age?: number | null
          created_at?: string
          full_name?: string
          id: string
        }
        Update: {
          account_type?: string
          age?: number | null
          created_at?: string
          full_name?: string
          id?: string
        }
        Relationships: []
      }
      quiz_questions: {
        Row: {
          explanation: string
          id: string
          options: NonNullable<Json>
          published: boolean
          question: string
        }
        ComputedFields: never
        Insert: {
          explanation: string
          id: string
          options: NonNullable<Json>
          published?: boolean
          question: string
        }
        Update: {
          explanation?: string
          id?: string
          options?: NonNullable<Json>
          published?: boolean
          question?: string
        }
        Relationships: []
      }
      quiz_responses: {
        Row: {
          answer_index: number
          created_at: string
          id: string
          question_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          answer_index: number
          created_at?: string
          id?: string
          question_id: string
          user_id: string
        }
        Update: {
          answer_index?: number
          created_at?: string
          id?: string
          question_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "quiz_responses_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "quiz_questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quiz_responses_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      safeguarding_information: {
        Row: {
          body: string
          id: string
          published: boolean
          title: string
        }
        ComputedFields: never
        Insert: {
          body: string
          id: string
          published?: boolean
          title: string
        }
        Update: {
          body?: string
          id?: string
          published?: boolean
          title?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      youth_ideas: {
        Row: {
          created_at: string
          id: string
          idea: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          idea: string
          status?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          idea?: string
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "youth_ideas_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      approved_youth_ideas: {
        Row: {
          created_at: string | null
          id: string | null
          idea: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string | null
          idea?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string | null
          idea?: string | null
        }
        Relationships: []
      }
      public_activity_partners: {
        Row: {
          id: string | null
          name: string | null
          neighborhood: string | null
          verification_status: string | null
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          id?: string | null
          name?: string | null
          neighborhood?: string | null
          verification_status?: string | null
          verified_at?: string | null
        }
        Update: {
          id?: string | null
          name?: string | null
          neighborhood?: string | null
          verification_status?: string | null
          verified_at?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "user"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "user"],
    },
  },
} as const
