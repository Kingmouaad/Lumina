export interface Post {
  id: string;
  Title: string;
  Content: string;
  createdAt: Date;
  updatedAt: Date;
  author: string;
  category: string;
  tags: string[];
  Status: "draft" | "published" ;
  isArchived?: boolean;
  isDeleted?: boolean;
  views: number;
  image: string;
}
export interface user {
  id: string;
  Name: string;
  Email: string;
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
