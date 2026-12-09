/**
 * API Service for AI Debate Analyzer & Voice NLP Assistant.
 * Communicates with the Flask REST backend endpoints.
 */

const API_BASE = (import.meta.env.VITE_API_URL || '/api').replace(/\/+$/, '');

async function parseJsonResponse(response, fallbackError) {
  const rawText = await response.text();
  let data = null;

  if (rawText) {
    try {
      data = JSON.parse(rawText);
    } catch {
      const hint =
        response.status === 404
          ? 'Backend API route not found (404). Make sure VITE_API_URL points to your live Render backend URL (ending in /api).'
          : `Backend returned non-JSON response (HTTP ${response.status}). If deployed on Render free tier, wait 30s for the server to wake up and retry.`;
      throw new Error(hint);
    }
  }

  if (!response.ok) {
    throw new Error((data && data.error) || fallbackError);
  }
  return data || {};
}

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

    return await parseJsonResponse(response, 'Failed to analyze argument');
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

    return await parseJsonResponse(response, 'Failed to compare arguments');
  } catch (error) {
    console.error('API compareArguments error:', error);
    throw error;
  }
}

export async function getHistory(limit = 10) {
  try {
    const response = await fetch(`${API_BASE}/history?limit=${limit}`);
    return await parseJsonResponse(response, 'Failed to fetch debate history');
  } catch (error) {
    console.error('API getHistory error:', error);
    throw error;
  }
}

export async function checkHealth() {
  try {
    const response = await fetch(`${API_BASE}/health`);
    return await parseJsonResponse(response, 'Health check failed');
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
  return parseJsonResponse(response, 'Failed to send chat message');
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
  return parseJsonResponse(response, 'Failed to process voice input');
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
  return parseJsonResponse(response, 'Failed to transcribe voice recording');
}

export async function getConversations({ userId, limit = 30 } = {}) {
  const params = new URLSearchParams({ limit: String(limit) });
  if (userId) params.set('user_id', userId);
  const response = await fetch(`${API_BASE}/conversations?${params.toString()}`);
  return parseJsonResponse(response, 'Failed to load conversations');
}

export async function getConversationById(conversationId) {
  const response = await fetch(`${API_BASE}/conversations/${encodeURIComponent(conversationId)}`);
  return parseJsonResponse(response, 'Failed to load conversation');
}

export async function deleteConversation(conversationId) {
  const response = await fetch(`${API_BASE}/conversations/${encodeURIComponent(conversationId)}`, {
    method: 'DELETE',
  });
  return parseJsonResponse(response, 'Failed to delete conversation');
}
