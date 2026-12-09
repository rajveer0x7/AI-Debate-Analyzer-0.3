/**
 * API Service for AI Debate Analyzer.
 * Communicates with the Flask REST backend endpoints.
 */

const API_BASE = import.meta.env.VITE_API_URL || '/api';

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
