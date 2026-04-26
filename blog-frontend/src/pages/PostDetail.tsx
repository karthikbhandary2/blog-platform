import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { marked } from 'marked';
import api from '../api';

interface Post {
  id: string;
  title: string;
  content: string;
  created_at: string;
}

export default function PostDetail() {
  const { id } = useParams();
  const [post, setPost] = useState<Post | null>(null);

  useEffect(() => {
    api.get(`/posts/${id}`).then(res => setPost(res.data));
  }, [id]);

  if (!post) return <div>Loading...</div>;

  return (
    <div>
      <Link to="/">← Back to Posts</Link>
      <h1>{post.title}</h1>
      <p>{new Date(post.created_at).toLocaleDateString()}</p>
      <div dangerouslySetInnerHTML={{ __html: marked(post.content) }} />
    </div>
  );
}
