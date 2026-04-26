import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { marked } from 'marked';
import api from '../api';
import { useAuth } from '../auth';

interface Post {
  id: string;
  title: string;
  content: string;
  created_at: string;
}

export default function Admin() {
  const { isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [posts, setPosts] = useState<Post[]>([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [editId, setEditId] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    loadPosts();
  }, [isAuthenticated, navigate]);

  const loadPosts = () => {
    api.get('/posts').then(res => setPosts(res.data || []));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editId) {
        await api.put(`/posts/${editId}`, { title, content });
      } else {
        await api.post('/posts', { title, content }, {
          headers: { 'Idempotency-Key': crypto.randomUUID() }
        });
      }
      setTitle('');
      setContent('');
      setEditId(null);
      loadPosts();
    } catch (err) {
      console.error(err);
      alert('Failed to save post. Please try again.');
    }
  };

  const handleEdit = (post: Post) => {
    setTitle(post.title);
    setContent(post.content);
    setEditId(post.id);
  };

  const handleDelete = async (id: string) => {
    try {
      await api.delete(`/posts/${id}`);
      loadPosts();
    } catch (err) {
      console.error(err);
      alert('Failed to delete post');
    }
  };

  if (!isAuthenticated) return null;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
        <Link to="/">← Back to Posts</Link>
        <button onClick={logout}>Logout</button>
      </div>
      <h1>Admin Panel</h1>
      
      <form onSubmit={handleSubmit} style={{ marginBottom: '30px' }}>
        <div>
          <input
            type="text"
            placeholder="Title"
            value={title}
            onChange={e => setTitle(e.target.value)}
            style={{ width: '100%', padding: '10px', marginBottom: '10px' }}
            required
          />
        </div>
        
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          <div>
            <h3>Editor</h3>
            <textarea
              placeholder="Content (Markdown)"
              value={content}
              onChange={e => setContent(e.target.value)}
              style={{ width: '100%', height: '300px', padding: '10px' }}
              required
            />
          </div>
          <div>
            <h3>Preview</h3>
            <div 
              style={{ border: '1px solid #ccc', padding: '10px', height: '300px', overflow: 'auto' }}
              dangerouslySetInnerHTML={{ __html: marked(content) }}
            />
          </div>
        </div>
        
        <button type="submit" style={{ padding: '10px 20px', marginTop: '10px' }}>
          {editId ? 'Update Post' : 'Create Post'}
        </button>
        {editId && (
          <button 
            type="button" 
            onClick={() => { setEditId(null); setTitle(''); setContent(''); }}
            style={{ padding: '10px 20px', marginLeft: '10px' }}
          >
            Cancel
          </button>
        )}
      </form>

      <h2>Existing Posts</h2>
      {posts.map(post => (
        <div key={post.id} style={{ marginBottom: '10px', padding: '10px', border: '1px solid #ccc' }}>
          <h3>{post.title}</h3>
          <button onClick={() => handleEdit(post)}>Edit</button>
          <button onClick={() => handleDelete(post.id)} style={{ marginLeft: '10px' }}>Delete</button>
        </div>
      ))}
    </div>
  );
}
