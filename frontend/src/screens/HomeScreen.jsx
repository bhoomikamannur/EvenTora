import React from 'react';
import PostCard from '../components/posts/PostCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import AnnouncementEventCard from '../components/events/AnnouncementEventCard';
import ClubLogo from '../components/common/ClubLogo';

const HomeScreen = ({ 
  posts, 
  events, 
  clubs, 
  joinedClubs, 
  onLike, 
  likedPosts, 
  onClubClick, 
  media,
  loading 
}) => {
  if (loading) {
    return <LoadingSpinner message="Loading your feed..." />;
  }

  const joinedClubsData = clubs.filter(c => joinedClubs.includes(c._id));

  return (
    <div className="space-y-6">
      {/* Your Communities */}
      <div className="bg-cream-card rounded-2xl shadow-sm border border-cream-dim p-4">
        <h3 className="font-display font-semibold text-ink mb-3">Your Communities</h3>
        <div className="flex gap-4 overflow-x-auto pb-2">
          {joinedClubsData.map(club => (
            <button 
              key={club._id} 
              onClick={() => onClubClick(club._id)}
              className="flex flex-col items-center gap-2 min-w-[80px] hover:opacity-80 transition"
            >
              <ClubLogo club={club} size={64} className="shadow-lg text-2xl" />
              <span className="text-xs font-medium text-center text-ink-soft">{club.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Recent Announcements */}
      <div className="bg-cream-card rounded-2xl shadow-sm border border-cream-dim p-4">
        <h3 className="font-display font-semibold text-ink mb-3">📢 Recent Announcements</h3>
        <div className="space-y-3">
          {events
            .filter(e => {
              if (e.isAcademic || !e.date) return false;
              // Keep today's events visible until the local calendar day ends.
              const today = new Date();
              const localToday = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
              return e.date >= localToday;
            })
            .sort((a, b) => {
              const dateTimeA = `${a.date}T${a.time || '00:00'}`;
              const dateTimeB = `${b.date}T${b.time || '00:00'}`;
              return dateTimeA.localeCompare(dateTimeB);
            })
            .slice(0, 3)
            .map(event => {
              // Extract clubId - could be string or object
              const clubId = typeof event.clubId === 'string' ? event.clubId : event.clubId?._id;
              const club = clubs.find(c => c._id === clubId);
              return (
                <AnnouncementEventCard
                  key={event._id}
                  event={event}
                  club={club}
                  onClick={() => onClubClick(clubId, 'announcements')}
                />
              );
            })}
        </div>
      </div>

      {/* Latest Media */}
      {media && media.length > 0 && (
        <div className="bg-cream-card rounded-2xl shadow-sm border border-cream-dim p-4">
          <h3 className="font-display font-semibold text-ink mb-3">🎬 Latest Media</h3>
          <div className="grid grid-cols-1 gap-4">
            {media.slice(0, 3).map(item => {
              const club = clubs.find(c => c._id === item.clubId);
              const getIcon = (type) => {
                switch(type) {
                  case 'youtube': return '▶️';
                  case 'instagram': return '📷';
                  case 'github': return '💻';
                  default: return '🔗';
                }
              };
              
              return (
                <div key={item._id} className="flex gap-3 p-3 rounded-xl border border-cream-dim hover:shadow-md transition">
                  <div 
                    className="w-20 h-20 rounded-lg flex items-center justify-center text-3xl flex-shrink-0"
                    style={{ background: `${club?.color}30` }}
                  >
                    {getIcon(item.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-semibold" style={{ color: club?.color }}>
                        {club?.name}
                      </span>
                      <span className="text-xs text-ink-faint">•</span>
                      <span className="text-xs text-ink-muted">{item.timestamp}</span>
                    </div>
                    <h4 className="font-semibold text-sm mb-1 truncate text-ink">{item.title}</h4>
                    <p className="text-xs text-ink-muted line-clamp-2">{item.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Latest Posts */}
      <div>
        <h3 className="font-display font-semibold text-ink mb-3 px-1">Latest Posts</h3>
        {posts.length > 0 ? (
          posts.map(post => {
            const postIdStr = typeof post._id === 'string' ? post._id : post._id?.toString();
            const isPostLiked = likedPosts.some(id => {
              const likedIdStr = typeof id === 'string' ? id : id?.toString();
              return likedIdStr === postIdStr;
            });
            return (
              <PostCard 
                key={post._id} 
                post={post} 
                onLike={onLike}
                isLiked={isPostLiked}
                isAdmin={false}
              />
            );
          })
        ) : (
          <div className="bg-cream-card rounded-2xl shadow-sm border border-cream-dim p-8 text-center">
            <p className="text-ink-muted">No posts yet. Join some communities to see their posts!</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default HomeScreen;