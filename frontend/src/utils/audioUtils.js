/**
 * Converts a browser-recorded audio Blob (e.g. WebM/Ogg/MP4) into a
 * 16kHz mono 16-bit PCM WAV Blob using the Web Audio API.
 */
export async function blobToWav(blob, targetSampleRate = 16000) {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) {
    throw new Error('Web Audio API is not supported in this browser.');
  }

  const audioCtx = new AudioCtx();
  try {
    const arrayBuffer = await blob.arrayBuffer();
    const audioBuffer = await audioCtx.decodeAudioData(arrayBuffer);

    // Mix down to mono
    const numChannels = audioBuffer.numberOfChannels;
    const length = audioBuffer.length;
    const mono = new Float32Array(length);
    for (let ch = 0; ch < numChannels; ch += 1) {
      const channelData = audioBuffer.getChannelData(ch);
      for (let i = 0; i < length; i += 1) {
        mono[i] += channelData[i] / numChannels;
      }
    }

    // Resample linearly to 16kHz
    const srcRate = audioBuffer.sampleRate;
    const resampledLength = Math.max(1, Math.round((length * targetSampleRate) / srcRate));
    const resampled = new Float32Array(resampledLength);
    const ratio = length / resampledLength;
    for (let i = 0; i < resampledLength; i += 1) {
      const srcIdx = i * ratio;
      const idx0 = Math.floor(srcIdx);
      const idx1 = Math.min(idx0 + 1, length - 1);
      const frac = srcIdx - idx0;
      resampled[i] = mono[idx0] * (1 - frac) + mono[idx1] * frac;
    }

    // Encode 16-bit PCM RIFF WAV
    const wavBuffer = new ArrayBuffer(44 + resampled.length * 2);
    const view = new DataView(wavBuffer);

    const writeStr = (offset, str) => {
      for (let i = 0; i < str.length; i += 1) {
        view.setUint8(offset + i, str.charCodeAt(i));
      }
    };

    writeStr(0, 'RIFF');
    view.setUint32(4, 36 + resampled.length * 2, true);
    writeStr(8, 'WAVE');
    writeStr(12, 'fmt ');
    view.setUint32(16, 16, true); // PCM chunk size
    view.setUint16(20, 1, true); // PCM format
    view.setUint16(22, 1, true); // Mono
    view.setUint32(24, targetSampleRate, true);
    view.setUint32(28, targetSampleRate * 2, true); // Byte rate
    view.setUint16(32, 2, true); // Block align
    view.setUint16(34, 16, true); // Bits per sample
    writeStr(36, 'data');
    view.setUint32(40, resampled.length * 2, true);

    let offset = 44;
    for (let i = 0; i < resampled.length; i += 1) {
      const clamped = Math.max(-1, Math.min(1, resampled[i]));
      view.setInt16(offset, clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff, true);
      offset += 2;
    }

    return new Blob([wavBuffer], { type: 'audio/wav' });
  } finally {
    await audioCtx.close().catch(() => {});
  }
}
