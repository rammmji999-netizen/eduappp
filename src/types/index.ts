export interface User {
  id: string;
  name: string;
  email: string;
  role: "STUDENT" | "ADMIN";
}

export interface Course {
  id: string;
  title: string;
  description: string;
  thumbnailUrl: string;
  instructorId: string;
}
