import posthog from 'posthog-js';

export class AnalyticsService {
  private isInitialized = false;
  private isDev = import.meta.env.MODE === 'development';

  constructor() {
    this.init();
  }

  private init() {
    // Only initialize in production or if explicitly enabled in development
    if (this.isDev && !import.meta.env.VITE_ENABLE_ANALYTICS) {
      console.log('Analytics disabled in development mode');
      return;
    }

    // Initialize PostHog with your project API key
    // Note: Replace with your actual PostHog API key and host
    const apiKey = import.meta.env.VITE_POSTHOG_API_KEY || 'phc_demo_key';
    const host = import.meta.env.VITE_POSTHOG_HOST || 'https://app.posthog.com';

    if (apiKey === 'phc_demo_key') {
      console.warn('Using demo PostHog API key. Please set VITE_POSTHOG_API_KEY in your environment.');
    }

    posthog.init(apiKey, {
      api_host: host,
      // Privacy-focused settings
      capture_pageview: false, // We'll manually track page views
      capture_pageleave: true,
      // Respect user privacy
      respect_dnt: true,
      // Session recording settings
      session_recording: {
        maskAllInputs: true,
        maskInputOptions: {
          password: true,
        },
      },
    });

    // Disable in development unless explicitly enabled
    if (this.isDev && !import.meta.env.VITE_ENABLE_ANALYTICS) {
      posthog.opt_out_capturing();
    }

    this.isInitialized = true;
  }

  // Application lifecycle events
  trackAppStart() {
    if (!this.isInitialized) return;
    
    posthog.capture('app_started', {
      platform: 'electron',
      version: '0.1.0',
      environment: import.meta.env.MODE,
    });
  }

  trackAppClose() {
    if (!this.isInitialized) return;
    
    posthog.capture('app_closed');
  }

  // View tracking
  trackViewChange(view: string, previousView?: string) {
    if (!this.isInitialized) return;
    
    posthog.capture('view_changed', {
      view,
      previous_view: previousView,
    });
  }

  // Note operations
  trackNoteCreated(noteId: string, hasContent: boolean = false) {
    if (!this.isInitialized) return;
    
    posthog.capture('note_created', {
      note_id: noteId,
      has_initial_content: hasContent,
    });
  }

  trackNoteEdited(noteId: string, contentLength: number) {
    if (!this.isInitialized) return;
    
    posthog.capture('note_edited', {
      note_id: noteId,
      content_length: contentLength,
    });
  }

  trackNoteDeleted(noteId: string) {
    if (!this.isInitialized) return;
    
    posthog.capture('note_deleted', {
      note_id: noteId,
    });
  }

  trackNoteMoved(noteId: string, fromPosition: any, toPosition: any) {
    if (!this.isInitialized) return;
    
    posthog.capture('note_moved', {
      note_id: noteId,
      from_position: fromPosition,
      to_position: toPosition,
    });
  }

  // Shelf operations
  trackShelfCreated(shelfId: string) {
    if (!this.isInitialized) return;
    
    posthog.capture('shelf_created', {
      shelf_id: shelfId,
    });
  }

  trackShelfDeleted(shelfId: string, noteCount: number) {
    if (!this.isInitialized) return;
    
    posthog.capture('shelf_deleted', {
      shelf_id: shelfId,
      note_count: noteCount,
    });
  }

  trackNoteAddedToShelf(noteId: string, shelfId: string) {
    if (!this.isInitialized) return;
    
    posthog.capture('note_added_to_shelf', {
      note_id: noteId,
      shelf_id: shelfId,
    });
  }

  trackNoteRemovedFromShelf(noteId: string, shelfId: string) {
    if (!this.isInitialized) return;
    
    posthog.capture('note_removed_from_shelf', {
      note_id: noteId,
      shelf_id: shelfId,
    });
  }

  // 3D interaction tracking
  trackCameraMovement(position: any, target: any) {
    if (!this.isInitialized) return;
    
    // Throttle camera movement events to avoid spam
    posthog.capture('camera_moved', {
      position,
      target,
    });
  }

  track3DObjectInteraction(objectType: 'note' | 'shelf', objectId: string, action: 'click' | 'hover' | 'drag') {
    if (!this.isInitialized) return;
    
    posthog.capture('3d_object_interaction', {
      object_type: objectType,
      object_id: objectId,
      action,
    });
  }

  // Editor tracking
  trackEditorOpened(noteId?: string) {
    if (!this.isInitialized) return;
    
    posthog.capture('editor_opened', {
      note_id: noteId,
      is_new_note: !noteId,
    });
  }

  trackEditorClosed(noteId?: string, sessionDuration?: number) {
    if (!this.isInitialized) return;
    
    posthog.capture('editor_closed', {
      note_id: noteId,
      session_duration: sessionDuration,
    });
  }

  // Search and discovery
  trackSearch(query: string, resultCount: number) {
    if (!this.isInitialized) return;
    
    posthog.capture('search_performed', {
      query_length: query.length,
      result_count: resultCount,
      // Don't track actual query for privacy
    });
  }

  // Collaboration events
  trackCollaborationStarted(sessionId: string) {
    if (!this.isInitialized) return;
    
    posthog.capture('collaboration_started', {
      session_id: sessionId,
    });
  }

  trackCollaborationEnded(sessionId: string, duration: number) {
    if (!this.isInitialized) return;
    
    posthog.capture('collaboration_ended', {
      session_id: sessionId,
      duration,
    });
  }

  // Error tracking
  trackError(error: Error, context?: any) {
    if (!this.isInitialized) return;
    
    posthog.capture('error_occurred', {
      error_message: error.message,
      error_stack: error.stack,
      context,
    });
  }

  // Performance tracking
  trackPerformance(metric: string, value: number, unit: string = 'ms') {
    if (!this.isInitialized) return;
    
    posthog.capture('performance_metric', {
      metric,
      value,
      unit,
    });
  }

  // Feature usage
  trackFeatureUsed(feature: string, metadata?: any) {
    if (!this.isInitialized) return;
    
    posthog.capture('feature_used', {
      feature,
      ...metadata,
    });
  }

  // User identification (optional, for authenticated users)
  identifyUser(userId: string, properties?: any) {
    if (!this.isInitialized) return;
    
    posthog.identify(userId, properties);
  }

  // Custom event tracking
  track(eventName: string, properties?: any) {
    if (!this.isInitialized) return;
    
    posthog.capture(eventName, properties);
  }

  // Shutdown
  shutdown() {
    if (!this.isInitialized) return;
    
    posthog.capture('analytics_shutdown');
    // Give time for the event to be sent
    setTimeout(() => {
      posthog.reset();
    }, 1000);
  }
}

// Singleton instance
export const analytics = new AnalyticsService();
