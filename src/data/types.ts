export interface Post {
  id: string;
  userId?: string;
  title: string;
  content: string;
  createdAt: Date;
  updatedAt: Date;
  author: string;
  category: string;
  tags: string[];
  status: "draft" | "published" | "archived";
  views: number;
  image: string;
  likesCount?: number;
  didLike?: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  createdAt: Date;
  description: string;
  type: string;
  profilePicture: string;
}

export interface Comment {
  id: string;
  postId: string;
  userId?: string;
  content: string;
  createdAt: Date;
  updatedAt?: Date;
  author?: string;
  authorName?: string;
  likesCount?: number;
  didLike?: boolean;
}

export interface PostLike {
  userId: string;
  postId: string;
  didLike: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface CommentLike {
  userId: string;
  commentId: string;
  didLike: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface Category {
  name: string;
}

