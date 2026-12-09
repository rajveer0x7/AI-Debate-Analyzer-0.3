/**
 * API Service for AI Debate Analyzer.
 * Communicates with the Flask REST backend endpoints.
 */

const API_BASE = (import.meta.env.VITE_API_URL || '/api').replace(/\/+$/, '');

export async function analyzeArgument({ topic, argument, position }) {
  try {
    const response = await fetch(`${API_BASE}/analyze`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        topic: topic.trim(),
        argument: argument.trim(),
        position: position.toUpperCase(),
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || 'Failed to analyze argument');
    }
    return data;
  } catch (error) {
    console.error('API analyzeArgument error:', error);
    throw error;
  }
}

export async function compareArguments({ topic, proArgument, conArgument }) {
  try {
    const response = await fetch(`${API_BASE}/compare`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        topic: topic.trim(),
        pro_argument: proArgument.trim(),
        con_argument: conArgument.trim(),
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || 'Failed to compare arguments');
    }
    return data;
  } catch (error) {
    console.error('API compareArguments error:', error);
    throw error;
  }
}

export async function getHistory(limit = 10) {
  try {
    const response = await fetch(`${API_BASE}/history?limit=${limit}`);
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || 'Failed to fetch debate history');
    }
    return data;
  } catch (error) {
    console.error('API getHistory error:', error);
    throw error;
  }
}

export async function checkHealth() {
  try {
    const response = await fetch(`${API_BASE}/health`);
    return await response.json();
  } catch (error) {
    return { status: 'offline', error: error.message };
  }
}

export async function sendChatMessage({ message, conversationId, userId, language = 'en-US' }) {
  const response = await fetch(`${API_BASE}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message,
      conversation_id: conversationId || undefined,
      user_id: userId,
      language,
    }),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'Failed to send chat message');
  }
  return data;
}

export async function sendVoiceTranscript({
  transcript,
  conversationId,
  userId,
  language = 'en-US',
  confidence,
  durationMs,
}) {
  const response = await fetch(`${API_BASE}/voice`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      transcript,
      conversation_id: conversationId || undefined,
      user_id: userId,
      language,
      confidence,
      duration_ms: durationMs,
    }),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'Failed to process voice input');
  }
  return data;
}

export async function sendVoiceAudio({
  audioBlob,
  conversationId,
  userId,
  language = 'en-US',
  durationMs,
}) {
  const formData = new FormData();
  formData.append('audio', audioBlob, 'recording.wav');
  formData.append('language', language);
  if (conversationId) formData.append('conversation_id', conversationId);
  if (userId) formData.append('user_id', userId);
  if (durationMs != null) formData.append('duration_ms', String(durationMs));

  const response = await fetch(`${API_BASE}/voice`, {
    method: 'POST',
    body: formData,
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'Failed to transcribe voice recording');
  }
  return data;
}

export async function getConversations({ userId, limit = 30 } = {}) {
  const params = new URLSearchParams({ limit: String(limit) });
  if (userId) params.set('user_id', userId);
  const response = await fetch(`${API_BASE}/conversations?${params.toString()}`);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'Failed to load conversations');
  }
  return data;
}

export async function getConversationById(conversationId) {
  const response = await fetch(`${API_BASE}/conversations/${encodeURIComponent(conversationId)}`);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'Failed to load conversation');
  }
  return data;
}

export async function deleteConversation(conversationId) {
  const response = await fetch(`${API_BASE}/conversations/${encodeURIComponent(conversationId)}`, {
    method: 'DELETE',
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'Failed to delete conversation');
  }
  return data;
}
