export interface Post {
  id: string;
  title: string;
  content: string;
  createdAt: Date;
  updatedAt: Date;
  author: string;
  category: string;
  tags: string[];
  status: "draft" | "published" ;
  isArchived?: boolean;
  isDeleted?: boolean;
  views: number;
  image: string;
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
  content: string;
  createdAt: Date;
  updatedAt: Date;
  author: string;
  postId: string;
}
export interface Like {
  id: string;
  userId: string;
  postId: string;
  createdAt: Date;
  updatedAt: Date;
}
export interface Category {
  name: string;
}
