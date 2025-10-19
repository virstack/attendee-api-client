// ============================================================================
// Types and Interfaces
// ============================================================================

type BotState =
    | "ready"
    | "joining"
    | "joined_not_recording"
    | "joined_recording"
    | "leaving"
    | "post_processing"
    | "fatal_error"
    | "waiting_room"
    | "ended"
    | "data_deleted"
    | "scheduled"
    | "staged"
    | "joined_recording_paused"
    | "joining_breakout_room"
    | "leaving_breakout_room"
    | "joined_recording_permission_denied";

type TranscriptionState = "not_started" | "in_progress" | "complete" | "failed";
type RecordingState = "not_started" | "in_progress" | "complete" | "failed" | "paused";
type CalendarPlatform = "google" | "microsoft";
type CalendarState = "connected" | "disconnected";

interface BotEvent {
    type: string;
    sub_type?: string | null;
    created_at: string;
}

interface Bot {
    id: string;
    metadata: Record<string, any>;
    meeting_url: string;
    state: BotState;
    events: BotEvent[];
    transcription_state: TranscriptionState;
    recording_state: RecordingState;
    join_at: string;
    deduplication_key: string;
}

interface TranscriptionSettings {
    deepgram?: {
        language?: string;
        detect_language?: boolean;
        callback?: string;
        keyterms?: string[];
        keywords?: string[];
        model?: string;
        redact?: ("pci" | "pii" | "numbers")[];
    };
    gladia?: {
        code_switching_languages?: string[];
        enable_code_switching?: boolean;
    };
    meeting_closed_captions?: {
        google_meet_language?: string;
        teams_language?: string;
        zoom_language?: string;
        merge_consecutive_captions?: boolean;
    };
    openai?: {
        model: "gpt-4o-transcribe" | "gpt-4o-mini-transcribe";
        prompt?: string;
        language?: string;
    };
    assembly_ai?: {
        language_code?: string;
        language_detection?: boolean;
        keyterms_prompt?: string[];
        speech_model?: "best" | "nano" | "slam-1" | "universal";
        speaker_labels?: boolean;
        use_eu_server?: boolean;
        language_detection_options?: {
            expected_languages?: string[];
            fallback_language?: string;
        };
    };
    sarvam?: {
        model?: "saarika:v2" | "saarika:v2.5";
        language_code?: string;
    };
    elevenlabs?: {
        model_id: "scribe_v1" | "scribe_v1_experimental";
        language_code?: string;
        tag_audio_events?: boolean;
    };
}

interface Webhook {
    url: string;
    triggers: Array<
        | "bot.state_change"
        | "transcript.update"
        | "chat_messages.update"
        | "participant_events.join_leave"
        | "calendar.events_update"
        | "calendar.state_change"
    >;
}

interface ExternalMediaStorageSettings {
    bucket_name: string;
    recording_file_name?: string;
}

interface BotImageRequest {
    type: "image/png";
    data: string;
}

interface BotChatMessageRequest {
    to?: "everyone" | "specific_user" | "everyone_but_host";
    to_user_uuid?: string;
    message: string;
}

interface RecordingSettings {
    format?: "mp4" | "mp3" | "none";
    view?: "speaker_view" | "gallery_view" | "speaker_view_no_sidebar";
    resolution?: "1080p" | "720p";
    record_chat_messages_when_paused?: boolean;
}

interface AutomaticLeaveSettings {
    silence_timeout_seconds?: number;
    silence_activate_after_seconds?: number;
    only_participant_in_meeting_timeout_seconds?: number;
    wait_for_host_to_start_meeting_timeout_seconds?: number;
    waiting_room_timeout_seconds?: number;
    max_uptime_seconds?: number | null;
}

interface CreateBotRequest {
    meeting_url: string;
    bot_name: string;
    bot_image?: BotImageRequest;
    metadata?: Record<string, any>;
    bot_chat_message?: BotChatMessageRequest;
    join_at?: string;
    calendar_event_id?: string;
    deduplication_key?: string;
    webhooks?: Webhook[];
    external_media_storage_settings?: ExternalMediaStorageSettings;
    transcription_settings?: TranscriptionSettings;
    recording_settings?: RecordingSettings;
    automatic_leave_settings?: AutomaticLeaveSettings;
    [key: string]: any; // Allow other settings like zoom_settings, teams_settings, etc.
}

interface UpdateBotRequest {
    join_at?: string;
    meeting_url?: string;
}

interface Recording {
    url: string;
    start_timestamp_ms: number;
}

interface TranscriptUtterance {
    speaker_name: string;
    speaker_uuid: string;
    speaker_user_uuid: string | null;
    speaker_is_host: boolean;
    timestamp_ms: number;
    duration_ms: number;
    transcription: any;
}

interface ChatMessage {
    id: string;
    text: string;
    timestamp_ms: string;
    timestamp: number;
    to: string;
    sender_name: string;
    sender_uuid: string;
    sender_user_uuid: string | null;
    additional_data: any;
}

interface ParticipantEvent {
    id: string;
    participant_name: string;
    participant_uuid: string;
    participant_user_uuid: string | null;
    participant_is_host: boolean;
    event_type: string;
    event_data: any;
    timestamp_ms: number;
}

interface Participant {
    id: string;
    name: string;
    uuid: string;
    user_uuid: string | null;
    is_host: boolean;
}

interface SendChatMessageRequest {
    to?: "everyone" | "specific_user" | "everyone_but_host";
    to_user_uuid?: string;
    message: string;
}

interface SpeechRequest {
    text: string;
    text_to_speech_settings: {
        google: {
            voice_language_code: string;
            voice_name: string;
        };
    };
}

interface OutputAudioRequest {
    type: "audio/mp3";
    data: string;
}

interface OutputVideoRequest {
    url: string;
}

interface Calendar {
    id: string;
    platform: CalendarPlatform;
    client_id: string;
    platform_uuid: string | null;
    state: CalendarState;
    metadata: Record<string, any>;
    deduplication_key: string | null;
    connection_failure_data: any;
    created_at: string;
    updated_at: string;
    last_successful_sync_at: string | null;
    last_attempted_sync_at: string | null;
}

interface CreateCalendarRequest {
    platform_uuid?: string;
    client_id: string;
    client_secret: string;
    refresh_token: string;
    platform: CalendarPlatform;
    metadata?: Record<string, any>;
    deduplication_key?: string;
}

interface UpdateCalendarRequest {
    client_secret?: string;
    refresh_token?: string;
    metadata?: Record<string, any>;
}

interface CalendarEvent {
    id: string;
    calendar_id: string;
    platform_uuid: string;
    meeting_url: string | null;
    start_time: string;
    end_time: string;
    is_deleted: boolean;
    attendees: any;
    ical_uid: string | null;
    name: string | null;
    raw: any;
    bots: Bot[];
    created_at: string;
    updated_at: string;
}

interface PaginatedResponse<T> {
    next: string | null;
    previous: string | null;
    results: T[];
}

interface ListBotsParams {
    cursor?: string;
    deduplication_key?: string;
    meeting_url?: string;
    states?: BotState[];
}

interface ListParticipantEventsParams {
    cursor?: string;
    after?: string;
    before?: string;
}

interface ListParticipantsParams {
    cursor?: string;
    id?: string;
    is_host?: boolean;
}

interface ListChatMessagesParams {
    cursor?: string;
    updated_after?: string;
}

interface GetTranscriptParams {
    updated_after?: string;
}

interface ListCalendarsParams {
    cursor?: string;
    deduplication_key?: string;
}

interface ListCalendarEventsParams {
    cursor?: string;
    calendar_id?: string;
    calendar_deduplication_key?: string;
    updated_after?: string;
}

// ============================================================================
// Main Client Class
// ============================================================================

class AttendeeAPIClient {
    private baseUrl: string;
    private apiToken: string;

    constructor(apiToken: string, baseUrl: string = "https://app.attendee.dev/api/v1") {
        this.apiToken = apiToken;
        this.baseUrl = baseUrl;
    }

    private getHeaders(): HeadersInit {
        return {
            "Authorization": `Token ${this.apiToken}`,
            "Content-Type": "application/json",
        };
    }

    private async request<T>(
        endpoint: string,
        options: RequestInit = {}
    ): Promise<T> {
        const url = `${this.baseUrl}${endpoint}`;

        const response = await fetch(url, {
            ...options,
            headers: this.getHeaders(),
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(
                `API request failed: ${response.status} ${response.statusText}\n${errorText}`
            );
        }

        return response.json();
    }

    // ============================================================================
    // Bot Management
    // ============================================================================

    /**
     * List bots with optional filters
     */
    async listBots(params?: ListBotsParams): Promise<PaginatedResponse<Bot>> {
        const queryParams = new URLSearchParams();
        if (params?.cursor) queryParams.append("cursor", params.cursor);
        if (params?.deduplication_key) queryParams.append("deduplication_key", params.deduplication_key);
        if (params?.meeting_url) queryParams.append("meeting_url", params.meeting_url);
        if (params?.states) params.states.forEach(state => queryParams.append("states", state));

        const query = queryParams.toString();
        return this.request<PaginatedResponse<Bot>>(`/bots${query ? `?${query}` : ""}`);
    }

    /**
     * Create a new bot to join a meeting
     */
    async createBot(data: CreateBotRequest): Promise<Bot> {
        return this.request<Bot>("/bots", {
            method: "POST",
            body: JSON.stringify(data),
        });
    }

    /**
     * Get bot details by bot ID
     */
    async getBot(botId: string): Promise<Bot> {
        return this.request<Bot>(`/bots/${botId}`);
    }

    /**
     * Update a scheduled bot
     */
    async updateBot(botId: string, data: UpdateBotRequest): Promise<Bot> {
        return this.request<Bot>(`/bots/${botId}`, {
            method: "PATCH",
            body: JSON.stringify(data),
        });
    }

    /**
     * Delete a scheduled bot
     */
    async deleteBot(botId: string): Promise<void> {
        await this.request(`/bots/${botId}`, {
            method: "DELETE",
        });
    }

    /**
     * Get recording for a specific bot
     */
    async getRecording(botId: string): Promise<Recording> {
        return this.request<Recording>(`/bots/${botId}/recording`);
    }

    /**
     * Get transcript for a specific bot
     */
    async getTranscript(botId: string, params?: GetTranscriptParams): Promise<TranscriptUtterance[]> {
        const queryParams = new URLSearchParams();
        if (params?.updated_after) queryParams.append("updated_after", params.updated_after);

        const query = queryParams.toString();
        return this.request<TranscriptUtterance[]>(`/bots/${botId}/transcript${query ? `?${query}` : ""}`);
    }

    /**
     * Get chat messages for a specific bot
     */
    async getChatMessages(
        botId: string,
        params?: ListChatMessagesParams
    ): Promise<PaginatedResponse<ChatMessage>> {
        const queryParams = new URLSearchParams();
        if (params?.cursor) queryParams.append("cursor", params.cursor);
        if (params?.updated_after) queryParams.append("updated_after", params.updated_after);

        const query = queryParams.toString();
        return this.request<PaginatedResponse<ChatMessage>>(
            `/bots/${botId}/chat_messages${query ? `?${query}` : ""}`
        );
    }

    /**
     * Get participant events (join/leave) for a specific bot
     */
    async getParticipantEvents(
        botId: string,
        params?: ListParticipantEventsParams
    ): Promise<PaginatedResponse<ParticipantEvent>> {
        const queryParams = new URLSearchParams();
        if (params?.cursor) queryParams.append("cursor", params.cursor);
        if (params?.after) queryParams.append("after", params.after);
        if (params?.before) queryParams.append("before", params.before);

        const query = queryParams.toString();
        return this.request<PaginatedResponse<ParticipantEvent>>(
            `/bots/${botId}/participant_events${query ? `?${query}` : ""}`
        );
    }

    /**
     * Get participants for a specific bot
     */
    async getParticipants(
        botId: string,
        params?: ListParticipantsParams
    ): Promise<PaginatedResponse<Participant>> {
        const queryParams = new URLSearchParams();
        if (params?.cursor) queryParams.append("cursor", params.cursor);
        if (params?.id) queryParams.append("id", params.id);
        if (params?.is_host !== undefined) queryParams.append("is_host", String(params.is_host));

        const query = queryParams.toString();
        return this.request<PaginatedResponse<Participant>>(
            `/bots/${botId}/participants${query ? `?${query}` : ""}`
        );
    }

    // ============================================================================
    // Bot Actions
    // ============================================================================

    /**
     * Make the bot leave the meeting
     */
    async leaveBot(botId: string): Promise<Bot> {
        return this.request<Bot>(`/bots/${botId}/leave`, {
            method: "POST",
        });
    }

    /**
     * Pause bot recording (Google Meet and MS Teams only)
     */
    async pauseRecording(botId: string): Promise<Bot> {
        return this.request<Bot>(`/bots/${botId}/pause_recording`, {
            method: "POST",
        });
    }

    /**
     * Resume bot recording
     */
    async resumeRecording(botId: string): Promise<Bot> {
        return this.request<Bot>(`/bots/${botId}/resume_recording`, {
            method: "POST",
        });
    }

    /**
     * Send a chat message in the meeting
     */
    async sendChatMessage(botId: string, data: SendChatMessageRequest): Promise<void> {
        await this.request(`/bots/${botId}/send_chat_message`, {
            method: "POST",
            body: JSON.stringify(data),
        });
    }

    /**
     * Make the bot speak in the meeting
     */
    async outputSpeech(botId: string, data: SpeechRequest): Promise<void> {
        await this.request(`/bots/${botId}/speech`, {
            method: "POST",
            body: JSON.stringify(data),
        });
    }

    /**
     * Output audio in the meeting
     */
    async outputAudio(botId: string, data: OutputAudioRequest): Promise<void> {
        await this.request(`/bots/${botId}/output_audio`, {
            method: "POST",
            body: JSON.stringify(data),
        });
    }

    /**
     * Output an image in the meeting
     */
    async outputImage(botId: string, data: BotImageRequest): Promise<void> {
        await this.request(`/bots/${botId}/output_image`, {
            method: "POST",
            body: JSON.stringify(data),
        });
    }

    /**
     * Output a video in the meeting
     */
    async outputVideo(botId: string, data: OutputVideoRequest): Promise<void> {
        await this.request(`/bots/${botId}/output_video`, {
            method: "POST",
            body: JSON.stringify(data),
        });
    }

    /**
     * Delete all data associated with a bot
     */
    async deleteBotData(botId: string): Promise<Bot> {
        return this.request<Bot>(`/bots/${botId}/delete_data`, {
            method: "POST",
        });
    }

    // ============================================================================
    // Calendar Management
    // ============================================================================

    /**
     * List calendars
     */
    async listCalendars(params?: ListCalendarsParams): Promise<PaginatedResponse<Calendar>> {
        const queryParams = new URLSearchParams();
        if (params?.cursor) queryParams.append("cursor", params.cursor);
        if (params?.deduplication_key) queryParams.append("deduplication_key", params.deduplication_key);

        const query = queryParams.toString();
        return this.request<PaginatedResponse<Calendar>>(`/calendars${query ? `?${query}` : ""}`);
    }

    /**
     * Create a new calendar connection
     */
    async createCalendar(data: CreateCalendarRequest): Promise<Calendar> {
        return this.request<Calendar>("/calendars", {
            method: "POST",
            body: JSON.stringify(data),
        });
    }

    /**
     * Get calendar details
     */
    async getCalendar(calendarId: string): Promise<Calendar> {
        return this.request<Calendar>(`/calendars/${calendarId}`);
    }

    /**
     * Update calendar credentials or metadata
     */
    async updateCalendar(calendarId: string, data: UpdateCalendarRequest): Promise<Calendar> {
        return this.request<Calendar>(`/calendars/${calendarId}`, {
            method: "PATCH",
            body: JSON.stringify(data),
        });
    }

    /**
     * Delete a calendar
     */
    async deleteCalendar(calendarId: string): Promise<void> {
        await this.request(`/calendars/${calendarId}`, {
            method: "DELETE",
        });
    }

    /**
     * List calendar events
     */
    async listCalendarEvents(
        params?: ListCalendarEventsParams
    ): Promise<PaginatedResponse<CalendarEvent>> {
        const queryParams = new URLSearchParams();
        if (params?.cursor) queryParams.append("cursor", params.cursor);
        if (params?.calendar_id) queryParams.append("calendar_id", params.calendar_id);
        if (params?.calendar_deduplication_key) {
            queryParams.append("calendar_deduplication_key", params.calendar_deduplication_key);
        }
        if (params?.updated_after) queryParams.append("updated_after", params.updated_after);

        const query = queryParams.toString();
        return this.request<PaginatedResponse<CalendarEvent>>(
            `/calendar_events${query ? `?${query}` : ""}`
        );
    }
}

export default AttendeeAPIClient;
