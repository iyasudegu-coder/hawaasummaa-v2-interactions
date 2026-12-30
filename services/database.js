import { DATABASE_ID, COLLECTIONS, databases } from "@/lib/appwrite";
import { ID, Query } from "appwrite";

// 1. Create a new post
export async function createPost(userId, userName, userEmail, content, imageUrl = '', imageId = '') {
    try {
        console.log('Creating Post for User: ', userId);

        const postData = {
            userId,
            userEmail,
            userName,
            content
        };

        if (imageUrl) {
            postData.imageUrl = imageUrl;
            postData.imageId = imageId;
        }
        const post = await databases.createDocument(
            DATABASE_ID,
            COLLECTIONS.POSTS,
            ID.unique(),
            postData
        );

        console.log('post created with ID: ', post.$id);
        return { success: true, post };
    } catch (error) {
        console.error('create post error:', error.message);
        return { success: false, error: error.message };
    }
}

// 2. GET ALL POSTS (Newest First)
export async function getALLPosts() {
    try {
        console.log('fetching all posts');

        const posts = await databases.listDocuments(
            DATABASE_ID,
            COLLECTIONS.POSTS,
            [
                Query.orderDesc('$createdAt') // Newest first
            ]
        );
        console.log(`found ${posts.total} posts`);
        return {
            success: true,
            posts: posts.documents
        };
    } catch (error) {
        console.error('Get posts error: ', error.message);
        return { success: false, error: error.message };
    }
}

// 3. Get posts by user
export async function getUserPosts(userId) {
    try {
        console.log('fetching posts for user:', userId);

        const posts = await databases.listDocuments(
            DATABASE_ID,
            COLLECTIONS.POSTS,
            [
                Query.equal('userId', userId),
                Query.orderDesc('$createdAt')
            ]
        );
        return { success: true, posts: posts.documents };
    } catch (error) {
        console.error('get user posts error:', error.message);
        return { success: false, error: error.message };
    }
}

// 4. DELETE ALL POST
export async function deletePost(postId) {
    try {
        console.log('deleting post', postId);
        await databases.deleteDocument(
            DATABASE_ID,
            COLLECTIONS.POSTS,
            postId
        );

        console.log('post deleted');
        return { success: true };
    } catch (error) {
        console.error('delete post error', error.message);
        return { success: false, error: error.message };
    }
}

// 5. TOGGLE LIKE ON POST
export async function toggleLikePost(postId, userId) {
    try {
        const post = await databases.getDocument(
            DATABASE_ID,
            COLLECTIONS.POSTS,
            postId
        );

        const currentLikedBy = Array.isArray(post.likedBy)
            ? post.likedBy
            : post.likedBy
            ? JSON.parse(post.likedBy)
            : [];

        const hasLiked = currentLikedBy.includes(userId);
        const updatedLikedBy = hasLiked
            ? currentLikedBy.filter((id) => id !== userId)
            : [...currentLikedBy, userId];

        const updated = await databases.updateDocument(
            DATABASE_ID,
            COLLECTIONS.POSTS,
            postId,
            {
                likes: updatedLikedBy.length,
                likedBy: Array.isArray(post.likedBy)
                    ? updatedLikedBy
                    : JSON.stringify(updatedLikedBy),
            }
        );

        return { success: true, post: updated, liked: !hasLiked };
    } catch (error) {
        console.error("toggle like error:", error.message);
        return { success: false, error: error.message };
    }
}

// 6. ADD COMMENT
export async function addComment(postId, userId, userName, content) {
    try {
        const comment = await databases.createDocument(
            DATABASE_ID,
            COLLECTIONS.COMMENTS,
            ID.unique(),
            {
                postId,
                userId,
                userName,
                content,
            }
        );

        const post = await databases.getDocument(
            DATABASE_ID,
            COLLECTIONS.POSTS,
            postId
        );
        const nextCount = (post.commentsCount || 0) + 1;
        await databases.updateDocument(
            DATABASE_ID,
            COLLECTIONS.POSTS,
            postId,
            { commentsCount: nextCount }
        );

        return { success: true, comment, commentsCount: nextCount };
    } catch (error) {
        console.error("add comment error:", error.message);
        return { success: false, error: error.message };
    }
}

// 7. GET COMMENTS FOR A POST
export async function getPostComments(postId) {
    try {
        const res = await databases.listDocuments(
            DATABASE_ID,
            COLLECTIONS.COMMENTS,
            [Query.equal("postId", postId), Query.orderAsc("$createdAt")]
        );
        return { success: true, comments: res.documents };
    } catch (error) {
        console.error("get comments error:", error.message);
        return { success: false, error: error.message };
    }
}