import { useState, useEffect } from 'react';
import { Youtube, Play } from 'lucide-react';
import PageBanner from '../components/PageBanner';
import { videoItems } from '../data/siteData';
import { DealsForeverApi } from '../services/api';
import { isItemActive } from '../utils/baseUrl';

const getFullImageUrl = (path: string) => {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('data:')) return path;

  const apiUrl = import.meta.env.VITE_API_BASE_URL || 'https://mydealforever.com/api';
  const baseApiUrl = apiUrl.replace(/\/api\/api\/?$/, '/api');
  return `${baseApiUrl.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`;
};

const getYoutubeId = (linkOrId: string) => {
  if (!linkOrId) return '';
  if (!linkOrId.includes('/') && !linkOrId.includes('.')) return linkOrId;

  try {
    const url = new URL(linkOrId);
    if (url.hostname.includes('youtube.com')) {
      return url.searchParams.get('v') || '';
    } else if (url.hostname.includes('youtu.be')) {
      return url.pathname.replace(/^\/+/, '');
    }
  } catch (e) {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = linkOrId.match(regExp);
    if (match && match[2].length === 11) {
      return match[2];
    }
  }
  return linkOrId;
};

export default function VideoGallery() {
  const [videos, setVideos] = useState<any[]>(videoItems);
  const [playingVideoId, setPlayingVideoId] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchVideos = async () => {
      try {
        setLoading(true);
        const data = await DealsForeverApi.getAllVideoGallery();
        const items = Array.isArray(data)
          ? data
          : data && Array.isArray(data.items)
          ? data.items
          : [];

        if (items.length > 0) {
          const activeVideos = items
            .filter(isItemActive)
            .sort((a: any, b: any) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
          setVideos(activeVideos);
        }
        setError(null);
      } catch (err: any) {
        console.error('Failed to load videos:', err);
        setError('Failed to fetch the latest videos. Showing offline videos.');
      } finally {
        setLoading(false);
      }
    };

    fetchVideos();
  }, []);

  return (
    <div>
      <PageBanner
        title="Video Gallery"
        subtitle="Watch videos from Deal Forever"
        breadcrumbs={[{ label: 'Video Gallery' }]}
      />

      <section className="section-padding bg-white">
        <div className="container-custom">

          {/* Subscribe Section */}
          <div className="text-center mb-10">
            <p className="text-[#555] text-sm mb-4">
              To watch more videos, subscribe to our Official YouTube Channel
            </p>

            <a
              href="https://www.youtube.com/@dealforever"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 transition-colors px-6 py-3 rounded-lg text-white font-bold text-sm"
            >
              <Youtube size={20} />
              Subscribe
            </a>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-amber-50 border-l-4 border-amber-500 rounded-r-xl flex items-center justify-between text-amber-800 text-sm max-w-4xl mx-auto">
              <span>{error}</span>
              <button
                onClick={() => setError(null)}
                className="text-amber-500 hover:text-amber-700 font-semibold"
              >
                Dismiss
              </button>
            </div>
          )}

          {loading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <div className="w-12 h-12 border-4 border-[#aa8453] border-t-transparent rounded-full animate-spin mb-4" />
              <p className="text-gray-500 font-medium">Loading videos...</p>
            </div>
          ) : (
            /* Videos Grid */
            <div className="grid sm:grid-cols-2 gap-6 max-w-4xl mx-auto">
              {videos.map((video, i) => {
                const videoKey = video.videoGalleryId || video.id || i;
                const youtubeId = getYoutubeId(video.youtubeLink || video.youtubeId);
                const categoryText = video.title || video.category || '';
                const titleText = video.subTitle || video.title || '';
                const thumbnailImage = video.imagePath
                  ? getFullImageUrl(video.imagePath)
                  : (youtubeId ? `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg` : '');
                const isPlaying = playingVideoId === videoKey;

                return (
                  <div
                    key={videoKey}
                    className="rounded-xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-md transition-shadow bg-white flex flex-col"
                  >
                    <div className="aspect-video w-full relative bg-black overflow-hidden">
                      {isPlaying && youtubeId ? (
                        <iframe
                          width="100%"
                          height="100%"
                          src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0&enablejsapi=1`}
                          title={titleText}
                          frameBorder="0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                          allowFullScreen
                          className="w-full h-full"
                        />
                      ) : (
                        <div
                          onClick={() => youtubeId && setPlayingVideoId(videoKey)}
                          className="relative w-full h-full cursor-pointer group flex items-center justify-center select-none"
                        >
                          {thumbnailImage ? (
                            <img
                              src={thumbnailImage}
                              alt={titleText}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                          ) : (
                            <div className="w-full h-full bg-gray-900 flex items-center justify-center text-white/60">
                              <Youtube size={48} className="text-red-500" />
                            </div>
                          )}
                          <div className="absolute inset-0 bg-black/25 group-hover:bg-black/40 transition-colors" />

                          {/* Play button badge overlay */}
                          {youtubeId && (
                            <div className="absolute w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-red-600/90 group-hover:bg-red-600 text-white flex items-center justify-center shadow-xl transition-transform duration-300 group-hover:scale-110">
                              <Play size={24} className="fill-white translate-x-0.5" />
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="p-4 flex flex-col flex-1 justify-between gap-3">
                      <div>
                        {categoryText && (
                          <p className="text-xs text-[#aa8453] font-semibold mb-1">
                            {categoryText}
                          </p>
                        )}

                        <h3 className="font-semibold text-[#191717] text-sm line-clamp-2">
                          {titleText}
                        </h3>
                      </div>

                      {youtubeId && (
                        <div className="flex items-center justify-between pt-2 border-t border-gray-100 mt-auto">
                          <button
                            onClick={() => setPlayingVideoId(isPlaying ? null : videoKey)}
                            className="text-xs font-semibold text-[#aa8453] hover:underline flex items-center gap-1"
                          >
                            {isPlaying ? 'Close Player' : 'Play Video'}
                          </button>
                          <a
                            href={video.youtubeLink || `https://www.youtube.com/watch?v=pjeDdY5w-kQ`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs text-gray-500 hover:text-red-600 font-medium transition-colors"
                          >
                            <Youtube size={14} className="text-red-600" />
                            Watch on YouTube
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

        </div>
      </section>
    </div>
  );
}