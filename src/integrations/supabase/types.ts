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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      lesson_progress: {
        Row: {
          completed_at: string
          id: string
          lesson_id: string
          user_id: string
        }
        Insert: {
          completed_at?: string
          id?: string
          lesson_id: string
          user_id: string
        }
        Update: {
          completed_at?: string
          id?: string
          lesson_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lesson_progress_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      lessons: {
        Row: {
          content: string
          content_am: string | null
          created_at: string
          duration_min: number
          id: string
          is_premium: boolean
          module_id: string
          order_index: number
          slug: string
          tips: string[] | null
          title: string
          title_am: string | null
          warnings: string[] | null
          xp_reward: number
        }
        Insert: {
          content: string
          content_am?: string | null
          created_at?: string
          duration_min?: number
          id?: string
          is_premium?: boolean
          module_id: string
          order_index?: number
          slug: string
          tips?: string[] | null
          title: string
          title_am?: string | null
          warnings?: string[] | null
          xp_reward?: number
        }
        Update: {
          content?: string
          content_am?: string | null
          created_at?: string
          duration_min?: number
          id?: string
          is_premium?: boolean
          module_id?: string
          order_index?: number
          slug?: string
          tips?: string[] | null
          title?: string
          title_am?: string | null
          warnings?: string[] | null
          xp_reward?: number
        }
        Relationships: [
          {
            foreignKeyName: "lessons_module_id_fkey"
            columns: ["module_id"]
            isOneToOne: false
            referencedRelation: "modules"
            referencedColumns: ["id"]
          },
        ]
      }
      library_resources: {
        Row: {
          created_at: string
          description: string | null
          description_am: string | null
          file_path: string | null
          file_size_bytes: number | null
          file_url: string | null
          id: string
          is_premium: boolean
          mime_type: string | null
          thumbnail_path: string | null
          thumbnail_url: string | null
          title: string
          title_am: string | null
          type: Database["public"]["Enums"]["resource_type"]
          updated_at: string
          uploaded_by: string | null
        }
        Insert: {
          created_at?: string
          description?: string | null
          description_am?: string | null
          file_path?: string | null
          file_size_bytes?: number | null
          file_url?: string | null
          id?: string
          is_premium?: boolean
          mime_type?: string | null
          thumbnail_path?: string | null
          thumbnail_url?: string | null
          title: string
          title_am?: string | null
          type: Database["public"]["Enums"]["resource_type"]
          updated_at?: string
          uploaded_by?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          description_am?: string | null
          file_path?: string | null
          file_size_bytes?: number | null
          file_url?: string | null
          id?: string
          is_premium?: boolean
          mime_type?: string | null
          thumbnail_path?: string | null
          thumbnail_url?: string | null
          title?: string
          title_am?: string | null
          type?: Database["public"]["Enums"]["resource_type"]
          updated_at?: string
          uploaded_by?: string | null
        }
        Relationships: []
      }
      modules: {
        Row: {
          color: string | null
          created_at: string
          description: string | null
          description_am: string | null
          icon: string | null
          id: string
          is_premium: boolean
          order_index: number
          slug: string
          title: string
          title_am: string | null
        }
        Insert: {
          color?: string | null
          created_at?: string
          description?: string | null
          description_am?: string | null
          icon?: string | null
          id?: string
          is_premium?: boolean
          order_index?: number
          slug: string
          title: string
          title_am?: string | null
        }
        Update: {
          color?: string | null
          created_at?: string
          description?: string | null
          description_am?: string | null
          icon?: string | null
          id?: string
          is_premium?: boolean
          order_index?: number
          slug?: string
          title?: string
          title_am?: string | null
        }
        Relationships: []
      }
      payments: {
        Row: {
          amount_etb: number
          created_at: string
          id: string
          method: Database["public"]["Enums"]["payment_method"]
          notes: string | null
          plan: string
          proof_url: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: Database["public"]["Enums"]["payment_status"]
          transaction_ref: string | null
          user_id: string
        }
        Insert: {
          amount_etb: number
          created_at?: string
          id?: string
          method: Database["public"]["Enums"]["payment_method"]
          notes?: string | null
          plan?: string
          proof_url?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["payment_status"]
          transaction_ref?: string | null
          user_id: string
        }
        Update: {
          amount_etb?: number
          created_at?: string
          id?: string
          method?: Database["public"]["Enums"]["payment_method"]
          notes?: string | null
          plan?: string
          proof_url?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["payment_status"]
          transaction_ref?: string | null
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          display_name: string | null
          email: string | null
          id: string
          is_premium: boolean
          language: string
          last_active_date: string | null
          level: number
          premium_until: string | null
          streak_days: number
          updated_at: string
          xp: number
        }
        Insert: {
          created_at?: string
          display_name?: string | null
          email?: string | null
          id: string
          is_premium?: boolean
          language?: string
          last_active_date?: string | null
          level?: number
          premium_until?: string | null
          streak_days?: number
          updated_at?: string
          xp?: number
        }
        Update: {
          created_at?: string
          display_name?: string | null
          email?: string | null
          id?: string
          is_premium?: boolean
          language?: string
          last_active_date?: string | null
          level?: number
          premium_until?: string | null
          streak_days?: number
          updated_at?: string
          xp?: number
        }
        Relationships: []
      }
      signals: {
        Row: {
          created_at: string
          direction: Database["public"]["Enums"]["signal_direction"]
          entry_price: number
          id: string
          is_active: boolean
          is_premium: boolean
          notes: string | null
          pair: string
          stop_loss: number
          take_profit: number
        }
        Insert: {
          created_at?: string
          direction: Database["public"]["Enums"]["signal_direction"]
          entry_price: number
          id?: string
          is_active?: boolean
          is_premium?: boolean
          notes?: string | null
          pair: string
          stop_loss: number
          take_profit: number
        }
        Update: {
          created_at?: string
          direction?: Database["public"]["Enums"]["signal_direction"]
          entry_price?: number
          id?: string
          is_active?: boolean
          is_premium?: boolean
          notes?: string | null
          pair?: string
          stop_loss?: number
          take_profit?: number
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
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
      payment_method: "cbe" | "telebirr" | "chapa"
      payment_status: "pending" | "approved" | "rejected"
      resource_type: "pdf" | "video" | "note"
      signal_direction: "buy" | "sell"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
      payment_method: ["cbe", "telebirr", "chapa"],
      payment_status: ["pending", "approved", "rejected"],
      resource_type: ["pdf", "video", "note"],
      signal_direction: ["buy", "sell"],
    },
  },
} as const
