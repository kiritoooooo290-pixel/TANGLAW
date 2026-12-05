import type { CommunityPostEngagement, PostCategory, PostModerationStatus, QuizTopic } from "@/lib/types";

type Table<Row, Insert, Update = Partial<Insert>> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: [];
};

export type Database = {
  public: {
    Tables: {
      lesson_completions: Table<
        { user_id: string; lesson_id: string; completed_at: string },
        { user_id: string; lesson_id: string; completed_at?: string }
      >;
      quiz_attempts: Table<
        { id: number; user_id: string; quiz_id: string; score: number; total: number; submitted_at: string },
        { id?: never; user_id: string; quiz_id: string; score: number; total: number; submitted_at?: string }
      >;
      quiz_question_attempts: Table<
        { id: number; attempt_id: number; user_id: string; quiz_id: string; question_id: string; topic: QuizTopic; lesson_id: string; is_correct: boolean; created_at: string },
        { id?: never; attempt_id: number; user_id: string; quiz_id: string; question_id: string; topic: QuizTopic; lesson_id: string; is_correct: boolean; created_at?: string }
      >;
      ai_chat_history: Table<
        { id: number; user_id: string; question: string; answer: string; created_at: string },
        { id?: never; user_id: string; question: string; answer: string; created_at?: string }
      >;
      tutor_hint_events: Table<
        { session_id: string; lesson_id: string; hint_level: string; created_at: string },
        { session_id: string; lesson_id: string; hint_level: string; created_at?: string }
      >;
      community_posts: Table<
        { id: string; user_id: string; title: string; category: PostCategory; author: string; content: string; created_at: string; status: PostModerationStatus },
        { id?: string; user_id: string; title: string; category: PostCategory; author: string; content: string; created_at?: string; status?: PostModerationStatus }
      >;
      community_post_votes: Table<
        { post_id: string; user_id: string; vote: number; created_at: string },
        { post_id: string; user_id: string; vote: number; created_at?: string }
      >;
      community_post_saves: Table<
        { post_id: string; user_id: string; created_at: string },
        { post_id: string; user_id: string; created_at?: string }
      >;
      community_post_comments: Table<
        { id: string; post_id: string; user_id: string; author: string; content: string; created_at: string },
        { id?: string; post_id: string; user_id: string; author: string; content: string; created_at?: string }
      >;
      community_post_reports: Table<
        { id: string; post_id: string; user_id: string; reason: string; details: string; created_at: string },
        { id?: string; post_id: string; user_id: string; reason: string; details?: string; created_at?: string }
      >;
      user_follows: Table<
        { follower_id: string; followed_id: string; created_at: string },
        { follower_id: string; followed_id: string; created_at?: string }
      >;
    };
    Views: Record<never, never>;
    Functions: {
      is_eligible_app_user: {
        Args: Record<never, never>;
        Returns: boolean;
      };
      record_tutor_hint_event: {
        Args: { p_lesson_id: string; p_hint_level: string; p_session_id: string };
        Returns: undefined;
      };
      record_quiz_attempt_with_results: {
        Args: { p_quiz_id: string; p_score: number; p_total: number; p_results: { question_id: string; topic: QuizTopic; lesson_id: string; is_correct: boolean }[] };
        Returns: number;
      };
      get_discoverable_learning_progress: {
        Args: { target_user_ids: string[] };
        Returns: { user_id: string; learning_progress_visible: boolean; completed_lesson_ids: string[]; quiz_attempt_count: number; total_answers: number; correct_answers: number; weakest_topic: QuizTopic | null; weakest_lesson_id: string | null }[];
      };
      get_profile_name_changes_remaining: {
        Args: Record<never, never>;
        Returns: number;
      };
      update_profile_display_name: {
        Args: { new_display_name: string };
        Returns: number;
      };
      complete_google_signup_profile: {
        Args: { new_display_name: string; new_role: string; new_year_level: string };
        Returns: undefined;
      };
      get_community_post_engagement: {
        Args: { post_ids: string[] };
        Returns: CommunityPostEngagement[];
      };
      get_community_post_comments: {
        Args: { target_post_id: string };
        Returns: { id: string; author: string; content: string; created_at: string }[];
      };
      create_community_post_comment: {
        Args: { target_post_id: string; comment_content: string };
        Returns: undefined;
      };
      report_community_post: {
        Args: { target_post_id: string; report_reason: string; report_details?: string };
        Returns: undefined;
      };
      search_profiles: {
        Args: { search_term: string };
        Returns: { user_id: string; display_name: string; role: string; year_level: string; can_follow: boolean }[];
      };
      get_user_follow_stats: {
        Args: { target_user_ids: string[] };
        Returns: { user_id: string; followers_count: number; following_count: number; is_following: boolean }[];
      };
      follow_user: {
        Args: { target_user_id: string };
        Returns: undefined;
      };
      unfollow_user: {
        Args: { target_user_id: string };
        Returns: undefined;
      };
      get_follow_list: {
        Args: { target_user_id: string; list_type: string; page_limit?: number; page_offset?: number };
        Returns: { user_id: string; display_name: string; role: string; year_level: string; is_following: boolean; can_follow: boolean }[];
      };
      get_follow_notifications: {
        Args: { page_limit?: number };
        Returns: { notification_id: string; follower_id: string; display_name: string; role: string; year_level: string; created_at: string; is_read: boolean }[];
      };
      mark_follow_notifications_read: {
        Args: Record<never, never>;
        Returns: undefined;
      };
      delete_follow_notification: {
        Args: { target_notification_id: string };
        Returns: undefined;
      };
      get_discoverable_profile: {
        Args: { target_user_id: string };
        Returns: { user_id: string; display_name: string; role: string; year_level: string; bio: string; created_at: string; avatar_path: string | null; can_follow: boolean }[];
      };
    };
    Enums: Record<never, never>;
    CompositeTypes: Record<never, never>;
  };
};
