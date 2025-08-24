import React, { useState } from 'react';
import { GuideSection as GuideSectionType } from '../../types';
import { EducationalContentService } from '../../services/educationalContent';

interface GuideSectionProps {
  section: GuideSectionType;
  className?: string;
}

export const GuideSection: React.FC<GuideSectionProps> = ({ section, className = '' }) => {
  const [imageError, setImageError] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const educationalService = EducationalContentService.getInstance();

  const handleImageError = () => {
    setImageError(true);
  };

  const handleAudioPlay = async () => {
    if (!section.audioUrl || isPlayingAudio) return;
    
    setIsPlayingAudio(true);
    try {
      await educationalService.playAudioPronunciation(section.audioUrl);
    } catch (error) {
      console.warn('Failed to play audio:', error);
    } finally {
      setIsPlayingAudio(false);
    }
  };

  return (
    <div className={`bg-white rounded-lg shadow-md p-6 ${className}`}>
      <div className="flex items-start justify-between mb-4">
        <h3 className="text-xl font-semibold text-gray-800">{section.title}</h3>
        {section.audioUrl && (
          <button
            onClick={handleAudioPlay}
            disabled={isPlayingAudio}
            className={`ml-4 p-2 rounded-full transition-colors ${
              isPlayingAudio
                ? 'bg-green-100 text-green-600'
                : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
            }`}
            aria-label={`Play pronunciation for ${section.title}`}
          >
            <svg
              className="w-5 h-5"
              fill="currentColor"
              viewBox="0 0 20 20"
              xmlns="http://www.w3.org/2000/svg"
            >
              {isPlayingAudio ? (
                <path
                  fillRule="evenodd"
                  d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z"
                  clipRule="evenodd"
                />
              ) : (
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z"
                  clipRule="evenodd"
                />
              )}
            </svg>
          </button>
        )}
      </div>

      {section.imageUrl && !imageError && (
        <div className="mb-4">
          <img
            src={section.imageUrl}
            alt={section.title}
            className="w-full h-48 object-cover rounded-lg"
            onError={handleImageError}
            loading="lazy"
          />
        </div>
      )}

      {imageError && section.imageUrl && (
        <div className="mb-4 h-48 bg-gray-100 rounded-lg flex items-center justify-center">
          <div className="text-center text-gray-500">
            <svg
              className="w-12 h-12 mx-auto mb-2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
            <p className="text-sm">Image not available</p>
          </div>
        </div>
      )}

      <p className="text-gray-700 leading-relaxed">{section.description}</p>
    </div>
  );
};