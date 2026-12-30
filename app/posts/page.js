'use client';
import ImageUploading from "@/components/imageUpload";
import { useState, useEffect } from "react";
import { getCurrentUser } from "@/services/auth";
import { createPost, getALLPosts, deletePost } from "@/services/database";
import PostActions from "@/components/PostActions";

export default function PostsPage(){
    const[imageUrl, setImageUrl] = useState('');
    const[imageId, setImageId] = useState('');
    const[user, setUser]=useState(null);
    const[posts, setPosts]=useState([]);
    const[newPost, setNewPost]=useState('');
    const[loading, setLoading]=useState(true);
    const[posting, setPosting]=useState(false);
    const[error, setError]=useState('');

    const loadPosts = async () => {
        const result = await getALLPosts();
        if (result.success) {
            setPosts(result.posts || []);
        } else {
            setError(result.error || 'Failed to load posts');
            setPosts([]);
        }
    };
    
    //check login and load posts on page load
    useEffect(()=>{
        checkUserAndLoadPosts();
    }, []);
    const checkUserAndLoadPosts= async () => {
        setLoading(true);
        try {
            //check if user is loged in
            const userResult = await getCurrentUser();
            if (userResult.success){
                setUser(userResult.user);
                //load posts
                await loadPosts();
            }else{
                setError(userResult.error);
            }
        } finally {
            setLoading(false);
        }
    };

    const handleCreatePost = async  (e)=>{
        e.preventDefault();
        if (!newPost.trim() || !user)return;

        setPosting(true);
        setError('');

        const result = await createPost(
            user.id,
            user.name,
            user.email,
            newPost,
            imageUrl,
            imageId
        );

        if (result.success) {
            setNewPost('');
            setImageUrl('');
            setImageId('');
            await loadPosts();  //refresh posts
        }else{
            setError(result.error);
        }

        setPosting(false);
    };

    const handleDeletePost = async (postId)=>{
        if (!confirm('Delete this posts?')) return;

        const result = await deletePost (postId);
        if (result.success){
            await loadPosts(); //refresh posts
        }else{
            setError(result.error);
        }
    };

    if (loading) {
        return(
            <div style={{textAlign: 'center', padding: '50px'}}>
                <h3>loading...</h3>

            </div>
        );
    }

    if (!user) {
        return(
            <div style={{textAlign: 'center', padding: '50px'}}>
                <h3>Please login First</h3>
                <div style={{marginTop: '20px'}}>
                    <a href="/login" style={{margin: '10px', padding: '10px 20px', backgroundColor: '#0070f3', color: 'white', textDecoration: 'none'}}>Login</a>
                    <a href="/register" style={{margin: '10px', padding: '10px 20px', backgroundColor: '#0070f3', color: 'white', textDecoration: 'none'}}>Register</a>
                </div>
            </div>
        );
    }

    return (
        <div style={{maxWidth: '600px', margin: '0 auto', padding: '20px'}}>

            {/*Header*/}
            <div style={{marginBottom: '30px', paddingBottom: '20px', borderBottom: '1px solid #ddd'}}></div>
            <h1>posts</h1>
            <p>loged in as:<strong>{user.name}</strong>({user.email})</p>

            {/*Create post form*/}
            <div style={{marginBottom: '40px', padding: '20px', border: '1px solid #ddd'}}>
                <h3>Create new post</h3>
                <form onSubmit={handleCreatePost}>
                    <textarea
                        value={newPost}
                        onChange={(e)=>setNewPost(e.target.value)}
                        placeholder="what's on your mind?"
                        rows={4}
                        style={{width: '100%', padding: '10px', marginBottom: '10px', fontFamily: 'inherit'}}
                        maxLength={500}
                    />
                       <ImageUploading
                       userId={user.id}
                       onImageUpload={(url, fileId) => {
                         setImageUrl(url);
                         setImageId(fileId);
                        }}
                        />
                    <div style={{display: 'flex', justifyContent: 'space-between'}}>
                        <span>{newPost.length}/500</span>
                        <button
                            type ="submit"
                            disabled={posting || !newPost.trim()}
                            style={{padding: '10px 20px',
                                backgroundColor: posting || !newPost.trim() ? '#ccc' : '#0070f3', 
                                color: 'white', 
                                cursor: posting || !newPost.trim() ? 'not-allowed' : 'pointer'     
                            }}
                        >
                            {posting ? 'posting...' : 'post'}
                        </button>
                    </div>
                </form>
            </div>

            {/*error message*/}
            {error && (
                <div style={{color: 'red',marginBottom: '20px', padding: '10px', backgroundColor: '#ffe6e6'}}>
                    {error}
                </div>
            )}

            {/*posts list */}
            <div>
                <h3>All Posts ({posts.length})</h3>
                {posts.length === 0 ? (
                    <p style={{textAlign: 'center', padding: '40px', color: '#666'}}>
                        No posts yet. Be the first to post!
                    </p>
                ) : (
                    <div>
                        {posts.map(post=>(
                            <div key={post.$id} style={{
                                marginBottom: '20px',
                                padding: '15px',
                                border: '1px solid #ddd',
                                backgroundColor: post.userId===user.$id ? '#f0f8ff' : 'white'
                            }}>
                                {/*Post Header */}
                                <div style={{display: 'flex', justifyContent: 'space-between', marginTop: '10px'}}>
                                    <div>
                                        <strong>{post.userName}</strong>
                                        <span style={{color: '#666', fontSize: '12px', marginLeft:'10px'}}>
                                            {new Date(post.$createdAt).toLocaleString()}
                                        </span>
                                    </div>
                                    {/*Delete button (only for users own posts) */}
                                    {post.userId===user.id &&(
                                        <button
                                            onClick={()=>handleDeletePost(post.$id)}
                                            style={{
                                                backgroundColor: '#ff4444',
                                                color: 'white',
                                                border: 'none',
                                                padding: '5px 10px',
                                                cursor: 'pointer'
                                            }}
                                        >
                                            Delete
                                        </button>
                                    )}
                                </div>
                                {/*post content */}
                                <p style={{margin: '10px', lineHeight:'1.6'}}>{post.content}</p>
                                {post.imageUrl && (
                                    <img
                                        src={post.imageUrl}
                                        alt="post"
                                        style={{maxWidth: '100%', maxHeight: '300px', marginBottom: '10px'}}
                                    />
                                )}
                                <PostActions post={post} user={user} onPostUpdated={loadPosts} />
                                {/* post footer*/}
                                 <div style={{fontSize: '12px', color: '#666', margin: '10px'}}>
                                    post ID: {post.$id.substring(0, 8)}...

                                 </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
            {/*Debug Info */}
            <div style={{fontSize: '12px', color: '#666', marginTop: '18px'}}>
                <h4>Debug Info</h4>
                <p><strong>User:</strong>{user.name}(ID: {user.id})</p>
                <p><strong>Posts in DB:</strong>{posts.length}</p>
                <p><strong>Your Posts</strong>{posts.filter(p=>p.userId === user.id).length}</p>
                <p><strong>Check Console (F12)</strong> for appwrite logs</p>
            </div>

            {/*Navigation*/}
            <div style={{marginTop: '30px', textAlign: 'center'}}>
                <a href="/" style={{color: '#8870f3'}}>Back to Home</a>

            </div>
        </div>
    );
}