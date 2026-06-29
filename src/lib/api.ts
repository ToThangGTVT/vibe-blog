export interface BlogPost {
  id: string;
  title: string;
  docId: string;
  date: string;
  description: string;
  coverImage: string;
  published: boolean;
}

export async function getPosts(spreadsheetId: string): Promise<BlogPost[]> {
  const targetUrl = `https://docs.google.com/spreadsheets/d/${spreadsheetId}/gviz/tq?tqx=out:json`;
  const res = await fetch(targetUrl);
  
  if (!res.ok) {
    throw new Error('Không thể kết nối. Hãy đảm bảo Google Sheet của bạn đã được "Bất kỳ ai có liên kết đều có thể xem".');
  }

  const text = await res.text();
  
  try {
    const jsonStr = text.substring(text.indexOf('{'), text.lastIndexOf('}') + 1);
    const data = JSON.parse(jsonStr);
    
    let headers = data.table.cols.map((c: any) => c.label?.toLowerCase().trim() || '');
    let dataRows = data.table.rows;
    
    if (!headers[0] && dataRows.length > 0) {
       headers = dataRows[0].c.map((cell: any) => cell?.v?.toString().toLowerCase().trim() || '');
       dataRows = dataRows.slice(1);
    }

    const idxTitle = headers.findIndex((h: string) => h.includes('title') || h.includes('tiêu đề'));
    const idxDocId = headers.findIndex((h: string) => h.includes('doc id') || h.includes('document'));
    const idxDate = headers.findIndex((h: string) => h.includes('date') || h.includes('ngày'));
    const idxDesc = headers.findIndex((h: string) => h.includes('desc') || h.includes('mô tả'));
    const idxCover = headers.findIndex((h: string) => h.includes('cover') || h.includes('image') || h.includes('ảnh'));
    const idxPublished = headers.findIndex((h: string) => h.includes('publish') || h.includes('trạng thái'));

    const fallback = { title: 0, docId: 1, date: 2, desc: 3, cover: 4, pub: 5 };
    const tIdx = idxTitle >= 0 ? idxTitle : fallback.title;
    const dIdx = idxDocId >= 0 ? idxDocId : fallback.docId;
    const dtIdx = idxDate >= 0 ? idxDate : fallback.date;
    const descIdx = idxDesc >= 0 ? idxDesc : fallback.desc;
    const covIdx = idxCover >= 0 ? idxCover : fallback.cover;
    const pubIdx = idxPublished >= 0 ? idxPublished : fallback.pub;

    const posts: BlogPost[] = dataRows.map((row: any, i: number) => {
      const cells = row.c;
      if (!cells) return null;
      
      const getCell = (idx: number) => cells[idx]?.f || cells[idx]?.v?.toString() || '';
      
      const publishedVal = getCell(pubIdx).toLowerCase().trim();
      const published = publishedVal === 'true' || publishedVal === 'yes' || publishedVal === 'published' || publishedVal === '1' || publishedVal === 'có' || publishedVal === 'công khai';

      const rawDocId = getCell(dIdx);
      let parsedDocId = rawDocId;
      if (rawDocId.includes('/document/d/')) {
        const match = rawDocId.match(/\/document\/d\/([a-zA-Z0-9-_]+)/);
        if (match) parsedDocId = match[1];
      } else {
        parsedDocId = rawDocId.trim();
      }

      return {
        id: parsedDocId || `post-${i}`,
        title: getCell(tIdx) || 'Untitled',
        docId: parsedDocId,
        date: getCell(dtIdx),
        description: getCell(descIdx),
        coverImage: getCell(covIdx),
        published
      };
    }).filter(Boolean);

    return posts.filter(p => p.docId && p.published);
  } catch (e) {
    throw new Error('Dữ liệu không đúng định dạng. Hãy kiểm tra lại các cột trên Google Sheet.');
  }
}

export async function getPostContent(docId: string): Promise<string> {
  let parsedDocId = docId;
  if (docId.includes('/document/d/')) {
    const match = docId.match(/\/document\/d\/([a-zA-Z0-9-_]+)/);
    if (match) parsedDocId = match[1];
  }

  const targetUrl = `https://docs.google.com/document/d/${parsedDocId}/export?format=html`;
  const res = await fetch(targetUrl);
  
  if (!res.ok) {
    const errorText = await res.text();
    console.error("Proxy error:", res.status, errorText);
    throw new Error('Không thể tải bài viết. Hãy đảm bảo Google Doc đã được "Chia sẻ công khai".');
  }

  const html = await res.text();
  const bodyMatch = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  return bodyMatch ? bodyMatch[1] : html;
}
