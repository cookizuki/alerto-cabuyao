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
      barangays: {
        Row: {
          boundary: unknown
          center: unknown
          created_at: string
          id: number
          name: string
          slug: string
        }
        ComputedFields: never
        Insert: {
          boundary?: unknown
          center: unknown
          created_at?: string
          id?: never
          name: string
          slug: string
        }
        Update: {
          boundary?: unknown
          center?: unknown
          created_at?: string
          id?: never
          name?: string
          slug?: string
        }
        Relationships: []
      }
      duplicate_links: {
        Row: {
          created_at: string
          distance_m: number
          duplicate_report_id: string
          id: number
          linked_by: string | null
          note: string | null
          primary_report_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          distance_m: number
          duplicate_report_id: string
          id?: never
          linked_by?: string | null
          note?: string | null
          primary_report_id: string
        }
        Update: {
          created_at?: string
          distance_m?: number
          duplicate_report_id?: string
          id?: never
          linked_by?: string | null
          note?: string | null
          primary_report_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "duplicate_links_duplicate_report_id_fkey"
            columns: ["duplicate_report_id"]
            isOneToOne: true
            referencedRelation: "dispatch_queue"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "duplicate_links_duplicate_report_id_fkey"
            columns: ["duplicate_report_id"]
            isOneToOne: true
            referencedRelation: "hazard_reports"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "duplicate_links_linked_by_fkey"
            columns: ["linked_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "duplicate_links_primary_report_id_fkey"
            columns: ["primary_report_id"]
            isOneToOne: false
            referencedRelation: "dispatch_queue"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "duplicate_links_primary_report_id_fkey"
            columns: ["primary_report_id"]
            isOneToOne: false
            referencedRelation: "hazard_reports"
            referencedColumns: ["id"]
          },
        ]
      }
      hazard_reports: {
        Row: {
          after_photo_url: string | null
          assigned_crew: string | null
          barangay_id: number
          before_photo_url: string
          category: Database["public"]["Enums"]["hazard_category"]
          created_at: string
          description: string
          dispatched_at: string | null
          dispatched_by: string | null
          duplicate_of: string | null
          gps_accuracy_m: number | null
          hidden_at: string | null
          hidden_by: string | null
          hidden_reason: string | null
          id: string
          is_hidden: boolean
          landmark: string | null
          latitude: number | null
          location: unknown
          longitude: number | null
          photos_removed: boolean
          rejection_reason: string | null
          reporter_id: string | null
          resolution_notes: string | null
          resolved_at: string | null
          resolved_by: string | null
          status: Database["public"]["Enums"]["report_status"]
          ticket_code: string
          title: string
          updated_at: string
          urgency: Database["public"]["Enums"]["urgency_level"]
          verified_at: string | null
          verified_by: string | null
        }
        ComputedFields: never
        Insert: {
          after_photo_url?: string | null
          assigned_crew?: string | null
          barangay_id: number
          before_photo_url: string
          category: Database["public"]["Enums"]["hazard_category"]
          created_at?: string
          description: string
          dispatched_at?: string | null
          dispatched_by?: string | null
          duplicate_of?: string | null
          gps_accuracy_m?: number | null
          hidden_at?: string | null
          hidden_by?: string | null
          hidden_reason?: string | null
          id?: string
          is_hidden?: boolean
          landmark?: string | null
          latitude?: never
          location: unknown
          longitude?: never
          photos_removed?: boolean
          rejection_reason?: string | null
          reporter_id?: string | null
          resolution_notes?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          status?: Database["public"]["Enums"]["report_status"]
          ticket_code?: string
          title: string
          updated_at?: string
          urgency: Database["public"]["Enums"]["urgency_level"]
          verified_at?: string | null
          verified_by?: string | null
        }
        Update: {
          after_photo_url?: string | null
          assigned_crew?: string | null
          barangay_id?: number
          before_photo_url?: string
          category?: Database["public"]["Enums"]["hazard_category"]
          created_at?: string
          description?: string
          dispatched_at?: string | null
          dispatched_by?: string | null
          duplicate_of?: string | null
          gps_accuracy_m?: number | null
          hidden_at?: string | null
          hidden_by?: string | null
          hidden_reason?: string | null
          id?: string
          is_hidden?: boolean
          landmark?: string | null
          latitude?: never
          location?: unknown
          longitude?: never
          photos_removed?: boolean
          rejection_reason?: string | null
          reporter_id?: string | null
          resolution_notes?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          status?: Database["public"]["Enums"]["report_status"]
          ticket_code?: string
          title?: string
          updated_at?: string
          urgency?: Database["public"]["Enums"]["urgency_level"]
          verified_at?: string | null
          verified_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "hazard_reports_barangay_id_fkey"
            columns: ["barangay_id"]
            isOneToOne: false
            referencedRelation: "barangays"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hazard_reports_dispatched_by_fkey"
            columns: ["dispatched_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hazard_reports_duplicate_of_fkey"
            columns: ["duplicate_of"]
            isOneToOne: false
            referencedRelation: "dispatch_queue"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hazard_reports_duplicate_of_fkey"
            columns: ["duplicate_of"]
            isOneToOne: false
            referencedRelation: "hazard_reports"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hazard_reports_hidden_by_fkey"
            columns: ["hidden_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hazard_reports_reporter_id_fkey"
            columns: ["reporter_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hazard_reports_resolved_by_fkey"
            columns: ["resolved_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hazard_reports_verified_by_fkey"
            columns: ["verified_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          barangay_id: number | null
          created_at: string
          full_name: string
          id: string
          is_active: boolean
          phone: string | null
          privacy_accepted_at: string | null
          role: Database["public"]["Enums"]["user_role"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          barangay_id?: number | null
          created_at?: string
          full_name: string
          id: string
          is_active?: boolean
          phone?: string | null
          privacy_accepted_at?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          updated_at?: string
        }
        Update: {
          barangay_id?: number | null
          created_at?: string
          full_name?: string
          id?: string
          is_active?: boolean
          phone?: string | null
          privacy_accepted_at?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_barangay_id_fkey"
            columns: ["barangay_id"]
            isOneToOne: false
            referencedRelation: "barangays"
            referencedColumns: ["id"]
          },
        ]
      }
      report_confirmations: {
        Row: {
          created_at: string
          report_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          report_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          report_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "report_confirmations_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: false
            referencedRelation: "dispatch_queue"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "report_confirmations_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: false
            referencedRelation: "hazard_reports"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "report_confirmations_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      report_status_logs: {
        Row: {
          changed_by: string | null
          created_at: string
          from_status: Database["public"]["Enums"]["report_status"] | null
          id: number
          note: string | null
          report_id: string
          to_status: Database["public"]["Enums"]["report_status"]
        }
        ComputedFields: never
        Insert: {
          changed_by?: string | null
          created_at?: string
          from_status?: Database["public"]["Enums"]["report_status"] | null
          id?: never
          note?: string | null
          report_id: string
          to_status: Database["public"]["Enums"]["report_status"]
        }
        Update: {
          changed_by?: string | null
          created_at?: string
          from_status?: Database["public"]["Enums"]["report_status"] | null
          id?: never
          note?: string | null
          report_id?: string
          to_status?: Database["public"]["Enums"]["report_status"]
        }
        Relationships: [
          {
            foreignKeyName: "report_status_logs_changed_by_fkey"
            columns: ["changed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "report_status_logs_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: false
            referencedRelation: "dispatch_queue"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "report_status_logs_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: false
            referencedRelation: "hazard_reports"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      dispatch_queue: {
        Row: {
          age_hours: number | null
          assigned_crew: string | null
          barangay_id: number | null
          barangay_name: string | null
          before_photo_url: string | null
          category: Database["public"]["Enums"]["hazard_category"] | null
          created_at: string | null
          duplicate_count: number | null
          id: string | null
          latitude: number | null
          longitude: number | null
          status: Database["public"]["Enums"]["report_status"] | null
          ticket_code: string | null
          title: string | null
          urgency: Database["public"]["Enums"]["urgency_level"] | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "hazard_reports_barangay_id_fkey"
            columns: ["barangay_id"]
            isOneToOne: false
            referencedRelation: "barangays"
            referencedColumns: ["id"]
          },
        ]
      }
      report_confirm_counts: {
        Row: {
          confirm_count: number | null
          report_id: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "report_confirmations_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: false
            referencedRelation: "dispatch_queue"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "report_confirmations_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: false
            referencedRelation: "hazard_reports"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      analytics_barangay_hotspots: {
        Args: { p_from?: string; p_to?: string }
        Returns: {
          barangay_id: number
          barangay_name: string
          critical_reports: number
          mttr_hours: number
          open_reports: number
          resolved_reports: number
          total_reports: number
        }[]
      }
      analytics_breakdown: {
        Args: { p_from?: string; p_to?: string }
        Returns: {
          kind: string
          label: string
          total: number
        }[]
      }
      analytics_kpis: {
        Args: { p_from?: string; p_to?: string }
        Returns: {
          critical_open: number
          duplicate_reports: number
          median_hours: number
          mttr_hours: number
          open_reports: number
          resolved_reports: number
          total_reports: number
        }[]
      }
      can_manage_barangay: {
        Args: { target_barangay: number }
        Returns: boolean
      }
      check_nearby_duplicates: {
        Args: {
          category_input: Database["public"]["Enums"]["hazard_category"]
          lat: number
          lng: number
          radius_meters?: number
        }
        Returns: {
          barangay_name: string
          before_photo_url: string
          category: Database["public"]["Enums"]["hazard_category"]
          created_at: string
          distance_m: number
          id: string
          status: Database["public"]["Enums"]["report_status"]
          ticket_code: string
          title: string
          urgency: Database["public"]["Enums"]["urgency_level"]
        }[]
      }
      current_user_role: {
        Args: Record<PropertyKey, never>
        Returns: Database["public"]["Enums"]["user_role"]
      }
      detect_barangay: {
        Args: { lat: number; lng: number }
        Returns: {
          barangay_id: number
          barangay_name: string
          distance_m: number
          method: string
        }[]
      }
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_staff: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_system_context: { Args: Record<PropertyKey, never>; Returns: boolean }
      link_duplicate: {
        Args: { duplicate_id: string; note?: string; primary_id: string }
        Returns: {
          created_at: string
          distance_m: number
          duplicate_report_id: string
          id: number
          linked_by: string | null
          note: string | null
          primary_report_id: string
        }
        SetofOptions: {
          from: "*"
          to: "duplicate_links"
          isOneToOne: true
          isSetofReturn: false
        }
      }
    }
    Enums: {
      hazard_category:
        | "Busted Streetlights"
        | "Open Drainage / Manholes"
        | "Road Potholes"
        | "Fallen Utility Wires"
        | "Obstructed Sidewalks"
        | "Damaged Public Property"
      report_status:
        | "Reported"
        | "Verified"
        | "Crew Dispatched"
        | "Resolved"
        | "Duplicate / Closed"
        | "Rejected"
      urgency_level: "Low" | "Moderate" | "High" | "Critical"
      user_role: "citizen" | "responder" | "admin"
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
      hazard_category: [
        "Busted Streetlights",
        "Open Drainage / Manholes",
        "Road Potholes",
        "Fallen Utility Wires",
        "Obstructed Sidewalks",
        "Damaged Public Property",
      ],
      report_status: [
        "Reported",
        "Verified",
        "Crew Dispatched",
        "Resolved",
        "Duplicate / Closed",
        "Rejected",
      ],
      urgency_level: ["Low", "Moderate", "High", "Critical"],
      user_role: ["citizen", "responder", "admin"],
    },
  },
} as const
