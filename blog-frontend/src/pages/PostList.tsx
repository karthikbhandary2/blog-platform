import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../auth';

interface Post {
  id: string;
  title: string;
  content: string;
  created_at: string;
}

export default function PostList() {
  const [posts, setPosts] = useState<Post[]>([]);
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    api.get('/posts').then(res => setPosts(res.data || []));
  }, []);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
        <h1>Blog Posts</h1>
        {isAuthenticated ? (
          <Link to="/admin">Admin Panel</Link>
        ) : (
          <Link to="/login">Login</Link>
        )}
      </div>
      {posts.length === 0 ? (
        <p>No posts yet. {isAuthenticated ? <Link to="/admin">Create one!</Link> : 'Check back later.'}</p>
      ) : (
        posts.map(post => (
          <div key={post.id} style={{ marginBottom: '20px', padding: '10px', border: '1px solid #ccc' }}>
            <h2><Link to={`/post/${post.id}`}>{post.title}</Link></h2>
            <p>{new Date(post.created_at).toLocaleDateString()}</p>
          </div>
        ))
      )}
    </div>
  );
}
