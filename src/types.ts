export interface Student {
  id: string;
  name: string;
  grade: string;
  room: string;
  avatarUrl: string;
  matricula: string;
  schoolId: string;
}

export interface ClassInfo {
  id: string;
  code: string;
  name: string;
  room: string;
  studentsCount: number;
}

export interface GradeItem {
  discipline: string;
  n1: number;
  n2: number;
  media: number;
  faltas: number;
  status: 'APROVADO' | 'RECUPERAÇÃO';
}

export interface MedicalCertificate {
  id: string;
  title: string;
  date: string;
  status: 'Homologado' | 'Processando';
}

export interface Message {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: string;
  avatarUrl: string;
  text: string;
  time: string;
  seenByMarcos?: boolean;
  attachment?: {
    name: string;
    size: string;
    type: string;
  };
}

export interface Conversation {
  id: string;
  name: string;
  role: string;
  subject: string;
  avatarUrl: string;
  lastMessage: string;
  time: string;
  online: boolean;
  active: boolean;
  messages: Message[];
}

export interface ActivityItem {
  id: string;
  type: 'warning' | 'parent' | 'check';
  content: string;
  time: string;
  avatarUrl?: string;
  authorName?: string;
}
