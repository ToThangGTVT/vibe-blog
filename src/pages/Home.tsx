import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BlogPost, getPosts } from '../lib/api';
import { ArrowRight, Settings, FileSpreadsheet, Loader2, FileText } from 'lucide-react';
import { format, parseISO } from 'date-fns';

export default function Home() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchPosts = async () => {
      const sheetId = '1xVRGhcYPvPG9YSgnj7RhWumKr2hj0678we_16f04sgY';

      try {
        setLoading(true);
        setError(null);
        const data = await getPosts(sheetId);
        // Sort by date descending
        const sorted = data.sort((a, b) => {
          if (!a.date || !b.date) return 0;
          return new Date(b.date).getTime() - new Date(a.date).getTime();
        });
        setPosts(sorted);
      } catch (err: any) {
        console.error('Failed to fetch posts:', err);
        setError(err.message || 'Failed to fetch posts');
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, [navigate]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin mb-4" />
        <p className="text-gray-500 font-medium">Fetching from Google Sheets...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-2xl mx-auto py-16 text-center">
        <div className="bg-red-50 text-red-700 p-6 rounded-xl border border-red-200 mb-6">
          <h2 className="font-bold text-lg mb-2">Lỗi kết nối</h2>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  if (posts.length === 0) {
    return (
      <div className="max-w-2xl mx-auto py-24 text-center">
        <div className="w-16 h-16 bg-gray-100 text-gray-400 rounded-full flex items-center justify-center mx-auto mb-6">
          <FileSpreadsheet className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold tracking-tight text-gray-900 mb-3">Chưa có bài viết nào</h2>
        <p className="text-gray-500 mb-8 max-w-md mx-auto">
          Đã kết nối thành công, nhưng chưa tìm thấy bài viết nào được public. Hãy đảm bảo cột "Published" được thiết lập thành "true".
        </p>
      </div>
    );
  }

  return (
    <div className="py-10 px-10 w-full max-w-5xl mx-auto">
      <div className="flex justify-between items-end mb-8">
        <h2 className="text-3xl font-serif italic text-[#1a1a1a]">Bài viết gần đây</h2>
        <div className="flex gap-4 text-xs font-medium border-b border-gray-200 pb-1">
          <span className="border-b border-black text-[#1a1a1a]">Gần đây nhất</span>
        </div>
      </div>
      
      <div className="grid gap-8 md:grid-cols-2">
        {posts.map((post, i) => {
          let formattedDate = post.date;
          try {
            if (post.date) {
              const d = new Date(post.date);
              if (!isNaN(d.getTime())) {
                formattedDate = format(d, 'd MMMM, yyyy');
              }
            }
          } catch (e) {
            // Ignore date format error
          }

          const isFeatured = i === 0;

          if (isFeatured) {
            return (
              <Link
                key={post.id}
                to={`/post/${post.docId}`}
                className="group col-span-1 md:col-span-2 bg-gray-50 p-8 flex flex-col justify-between border border-gray-100 hover:border-gray-200 transition-colors"
              >
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <span className="bg-black text-white px-2 py-0.5 text-[10px] uppercase font-bold tracking-tighter">Nổi bật</span>
                    <span className="text-xs text-gray-400">{formattedDate}</span>
                  </div>
                  <h3 className="text-4xl font-serif leading-tight mb-4 max-w-2xl text-[#1a1a1a] group-hover:underline underline-offset-4 decoration-1">{post.title}</h3>
                  <p className="text-gray-500 max-w-xl text-sm leading-relaxed mb-6">
                    {post.description}
                  </p>
                </div>
                <div className="flex justify-between items-center mt-6">
                  <div className="flex gap-2">
                    <span className="text-[11px] border border-gray-200 px-3 py-1 rounded-full text-gray-500 bg-white">Blog</span>
                  </div>
                  <span className="text-xs font-bold uppercase underline underline-offset-4 tracking-widest text-[#1a1a1a]">Đọc tiếp</span>
                </div>
              </Link>
            );
          }

          return (
            <Link
              key={post.id}
              to={`/post/${post.docId}`}
              className="group border-t border-gray-100 pt-6 block hover:bg-gray-50/50 transition-colors -mx-4 px-4 pb-4"
            >
              <span className="text-[10px] text-gray-400 uppercase font-bold mb-2 block">Cập nhật</span>
              <h4 className="text-xl font-serif mb-2 leading-snug text-[#1a1a1a] group-hover:underline underline-offset-4 decoration-1">{post.title}</h4>
              <p className="text-xs text-gray-400">{formattedDate}</p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
