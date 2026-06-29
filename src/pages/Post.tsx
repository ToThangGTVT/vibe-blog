import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getPostContent, getPosts, BlogPost } from '../lib/api';
import { ArrowLeft, Loader2, Calendar, FileText } from 'lucide-react';
import { format } from 'date-fns';

export default function Post() {
  const { docId } = useParams<{ docId: string }>();
  const [content, setContent] = useState<string>('');
  const [postMeta, setPostMeta] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchContent = async () => {
      if (!docId) return;
      
      try {
        setLoading(true);
        setError(null);
        
        // Fetch HTML content from Google Docs
        const html = await getPostContent(docId);
        setContent(html);

        // Try to fetch metadata from sheet if possible
        const sheetId = '1xVRGhcYPvPG9YSgnj7RhWumKr2hj0678we_16f04sgY';
        if (sheetId) {
          const posts = await getPosts(sheetId);
          const meta = posts.find(p => p.docId === docId);
          if (meta) setPostMeta(meta);
        }

      } catch (err: any) {
        console.error('Failed to fetch document:', err);
        setError(err.message || 'Failed to load post content');
      } finally {
        setLoading(false);
      }
    };

    fetchContent();
  }, [docId]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin mb-4" />
        <p className="text-gray-500 font-medium">Loading Google Doc...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-3xl mx-auto py-16 text-center">
        <div className="bg-red-50 text-red-700 p-6 rounded-xl border border-red-200 mb-6">
          <h2 className="font-bold text-lg mb-2">Could not load post</h2>
          <p>{error}</p>
        </div>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-gray-900 text-white rounded-lg font-medium hover:bg-gray-800 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </Link>
      </div>
    );
  }

  let formattedDate = postMeta?.date || '';
  if (formattedDate) {
    try {
      const d = new Date(formattedDate);
      if (!isNaN(d.getTime())) {
        formattedDate = format(d, 'MMMM d, yyyy');
      }
    } catch(e) {}
  }

  return (
    <article className="max-w-3xl mx-auto py-10 px-6">
      <Link 
        to="/"
        className="inline-flex items-center text-xs font-bold tracking-widest uppercase text-gray-400 hover:text-black transition-colors mb-12"
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        Trở lại
      </Link>

      {postMeta && (
        <header className="mb-16">
          <div className="flex items-center gap-2 mb-6">
            <span className="bg-black text-white px-2 py-0.5 text-[10px] uppercase font-bold tracking-tighter">Bài viết</span>
            <span className="text-xs text-gray-400">{formattedDate}</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-serif leading-tight text-[#1a1a1a] mb-6">
            {postMeta.title}
          </h1>
          <div className="flex items-center gap-4 text-xs text-gray-400 border-b border-gray-100 pb-6">
            <span className="uppercase tracking-widest">Workspace.Blog</span>
            <span>•</span>
            <span className="italic flex items-center gap-1">
              <FileText className="w-3 h-3" />
              Nguồn: Google Docs
            </span>
          </div>
        </header>
      )}

      {/* 
        Google Docs HTML has specific styling, we use a wrapper to handle image 
        widths and general typography. 
      */}
      <div 
        className="prose prose-lg max-w-none 
          prose-headings:font-serif prose-headings:font-normal prose-headings:text-[#1a1a1a]
          prose-a:text-black prose-a:underline prose-a:underline-offset-4
          prose-img:mx-auto prose-img:border prose-img:border-gray-100
          prose-p:leading-relaxed prose-p:text-gray-700
          google-doc-content"
        dangerouslySetInnerHTML={{ __html: content }}
      />
      
      <style>{`
        .google-doc-content {
          font-family: inherit !important;
        }
        .google-doc-content * {
          max-width: 100% !important;
        }
        .google-doc-content img {
          height: auto !important;
          margin-top: 2rem;
          margin-bottom: 2rem;
        }
        .google-doc-content table {
          width: 100% !important;
          border-collapse: collapse;
        }
        .google-doc-content td, .google-doc-content th {
          border: 1px solid #f3f4f6;
          padding: 0.75rem;
        }
      `}</style>
    </article>
  );
}
