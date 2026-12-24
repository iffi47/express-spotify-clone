import { useEffect } from 'react';
import { getErrorMessage } from '@/api/apiError';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { songsApi } from '@/features/songs/api/songsApi';
import { audioEngine } from '../audioEngine';
import { playbackPaused, skippedNext, trackFailed, trackReady } from '../playerSlice';
import { selectCurrentTrack } from '../playerSelectors';

/** Keeps the audio element in step with the player slice. Mount it exactly once. */
export const useAudioPlayback = () => {
  const dispatch = useAppDispatch();
  const { loadId, isPlaying, status, volume, isMuted } = useAppSelector((state) => state.player);
  const songId = useAppSelector(selectCurrentTrack)?.songId;

  useEffect(() => {
    audioEngine.stop();
    if (!songId) return;

    // Fetching the song by id also makes the backend count a play.
    const request = dispatch(
      songsApi.endpoints.getSongForPlayback.initiate(songId, {
        forceRefetch: true,
        subscribe: false,
      }),
    );
    let isCurrent = true;
    request
      .unwrap()
      .then((song) => {
        if (!isCurrent) return;
        audioEngine.load(song.audioUrl);
        dispatch(trackReady());
      })
      .catch((error: unknown) => {
        if (isCurrent) dispatch(trackFailed(getErrorMessage(error)));
      });
    return () => {
      isCurrent = false;
    };
  }, [dispatch, songId, loadId]);

  useEffect(() => {
    if (status !== 'ready') return;
    if (!isPlaying) {
      audioEngine.pause();
      return;
    }
    audioEngine.play().catch((error: unknown) => {
      // The browser blocked autoplay: show the track as paused.
      if (error instanceof DOMException && error.name === 'NotAllowedError') {
        dispatch(playbackPaused());
      }
    });
  }, [dispatch, isPlaying, status, loadId]);

  useEffect(() => audioEngine.setVolume(volume, isMuted), [volume, isMuted]);

  useEffect(() => {
    const subscriptions = [
      audioEngine.on('ended', () => dispatch(skippedNext())),
      audioEngine.on('error', () => {
        if (audioEngine.hasSource) dispatch(trackFailed("This song's audio can't be played."));
      }),
    ];
    return () => subscriptions.forEach((unsubscribe) => unsubscribe());
  }, [dispatch]);
};
