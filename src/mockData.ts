import { Student, Conversation, ClassInfo, ActivityItem, GradeItem, MedicalCertificate } from './types';

export const mockStudents: Student[] = [
  {
    id: 'sofia',
    name: 'Sofia Martins',
    grade: '8º Ano - Ensino Fundamental',
    room: '8º A - Manhã',
    avatarUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBEkuBhVRqppC-Zo8puvloBLUeV7gtfKtzxAR50b2ti9GwbbnJWa2wOKhnrlcJCO8Oh7w3PVLrrE6teui-UdYD0O9_yNyoAMxK8sQL6yGXrvfwIPyt9mQG0IAihmblg91OfBZee5UwIOnjJ5R_FAVWRhl9W4RRvB5AjaeVxk9KBLenOH5WaeekLPAhdaYopArtf1EVnNkm5SpwBEYtl6mhzn9yYSVy8XP8IvffTwBbRRDmYAeZB0oAfXFGh_JSehcSWsn40Br8Tmcw',
    matricula: '2024.1.00892',
    schoolId: 'SC-3342'
  },
  {
    id: 'lucas',
    name: 'Lucas Silva',
    grade: '8º Ano',
    room: 'Sala 402',
    avatarUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBYzXcdSUyoemGox7EQQrEkPTsD89v8QmBQU24areypCxsuZQO7rAEg8-5iYvmyxCOrknfKdga0jICl1B5zk9UbN9qgUxoi3AxQFVU7HCnF9VAGAzx8e_YJ1aSkLTyvMQ7n1odrrovkVvnzMrGnNxej7uirDkCZNlQCk-8i7wnfzesw6K7ao3GMci2GlxEtJSQwBtZpVPEEm9P4YOrn1SMBGQ5pT-5b7mqb0USGoQZeqsX4RG0y-Fvw9lJ9dRu4W9K-JBNR5GNvkGs',
    matricula: '2024.1.00612',
    schoolId: 'SC-3129'
  },
  {
    id: 'leonardo',
    name: 'Leonardo Silva',
    grade: '8º Ano - Turma B',
    room: 'Sala 204',
    avatarUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDAGxI_SA2W1C9OE4R6bsuqE2ZrQ3yJ50dDPX80mcG7QIzVzmkJ8ub1VBopUAqoVZsXApGBWBoHgsyCxn7ocWqPuamhcasyoMwnGaTQv9n-sp3gQ55PLz-UeEOcVSJIXzx25xbm_Wo_Cfl3p1NtFuPcDCdbHXRCnDLCcN-LeikUEaYu6BQDswGKpx_khjiPklE-U8g7f6DYpnveTvnAMnBgMuOH72axEhI95G0GbJlJFyDx63stVLqaXYuU3H-RR-Ev5AmaSjWio3A',
    matricula: '2024.1.00554',
    schoolId: 'SC-3088'
  }
];

export const mockGradesByStudent: Record<string, GradeItem[]> = {
  sofia: [
    { discipline: 'Matemática', n1: 8.5, n2: 9.0, media: 8.8, faltas: 2, status: 'APROVADO' },
    { discipline: 'Português', n1: 7.0, n2: 7.5, media: 7.3, faltas: 4, status: 'APROVADO' },
    { discipline: 'Ciências', n1: 9.5, n2: 10.0, media: 9.8, faltas: 0, status: 'APROVADO' },
    { discipline: 'História', n1: 6.0, n2: 5.5, media: 5.8, faltas: 6, status: 'RECUPERAÇÃO' }
  ],
  lucas: [
    { discipline: 'Matemática', n1: 9.0, n2: 9.5, media: 9.3, faltas: 1, status: 'APROVADO' },
    { discipline: 'Português', n1: 8.0, n2: 8.0, media: 8.0, faltas: 2, status: 'APROVADO' },
    { discipline: 'Ciências', n1: 7.5, n2: 7.8, media: 7.7, faltas: 5, status: 'APROVADO' },
    { discipline: 'História', n1: 8.5, n2: 9.0, media: 8.8, faltas: 3, status: 'APROVADO' }
  ],
  leonardo: [
    { discipline: 'Matemática', n1: 6.5, n2: 6.0, media: 6.3, faltas: 6, status: 'RECUPERAÇÃO' },
    { discipline: 'Português', n1: 7.5, n2: 8.0, media: 7.8, faltas: 1, status: 'APROVADO' },
    { discipline: 'Ciências', n1: 8.0, n2: 7.0, media: 7.5, faltas: 3, status: 'APROVADO' },
    { discipline: 'História', n1: 9.0, n2: 9.5, media: 9.3, faltas: 0, status: 'APROVADO' }
  ]
};

export const mockCertificatesByStudent: Record<string, MedicalCertificate[]> = {
  sofia: [
    { id: '1', title: 'Cirurgia de Apêndice', date: '12/03/2024', status: 'Homologado' },
    { id: '2', title: 'Consulta Odontológica', date: '05/02/2024', status: 'Processando' }
  ],
  lucas: [
    { id: '3', title: 'Exame de Vista', date: '18/04/2024', status: 'Homologado' }
  ],
  leonardo: [
    { id: '4', title: 'Lesão no Joelho (Educação Física)', date: '10/05/2024', status: 'Processando' }
  ]
};

export const mockConversations: Conversation[] = [
  {
    id: 'marcos',
    name: 'Prof. Marcos Rocha',
    role: 'Prof. Marcos Rocha',
    subject: 'Mathematics - 8th Grade',
    avatarUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCdebz1YUBapetJLNZZSV-kPfsvmnXFNigz2kHtfViv7BHNxjaauWFUjT9A_NkYkyddUrmSlxvyl_v4pJQpfbWcz7HvOKeK0nJpJFXQEe4VjppzQNPwz7J9fVK8WeZNy5RXKtSda3HpzyOCz8G9Xw6AmCCxE1cgVn8V9WSgcq9vBRGUzVJRnEaD6Yb_Yg9CQiXDjNS81ZrBPsf8GCWVrvdEx-BPq1DrcGwcOoe8J0i928Z6US7fhvsie6nlhSn4C62TnFqbA0F2efI',
    lastMessage: 'Sure, the test date has been moved to...',
    time: '10:45 AM',
    online: true,
    active: true,
    messages: [
      {
        id: 'm1',
        senderId: 'marcos',
        senderName: 'Prof. Marcos Rocha',
        senderRole: 'Mathematics - 8th Grade',
        avatarUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCdebz1YUBapetJLNZZSV-kPfsvmnXFNigz2kHtfViv7BHNxjaauWFUjT9A_NkYkyddUrmSlxvyl_v4pJQpfbWcz7HvOKeK0nJpJFXQEe4VjppzQNPwz7J9fVK8WeZNy5RXKtSda3HpzyOCz8G9Xw6AmCCxE1cgVn8V9WSgcq9vBRGUzVJRnEaD6Yb_Yg9CQiXDjNS81ZrBPsf8GCWVrvdEx-BPq1DrcGwcOoe8J0i928Z6US7fhvsie6nlhSn4C62TnFqbA0F2efI',
        text: "Good morning! I wanted to inform you that Lucas's performance in the last algebra quiz was excellent. He showed a great understanding of quadratic equations.",
        time: '09:15 AM'
      },
      {
        id: 'm2',
        senderId: 'parent',
        senderName: 'Sofia Martins (Mãe)',
        senderRole: 'Responsável',
        avatarUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCdTsBpNqB5vJLYq5ukz-ucjHfRIY9tT77qje3nWAHDpNKCwAmRBsAVzKD0eoTXOs-KLYGuS5PTdGs7ah5VuBJ6cdYBFZl3xT-QFZu3Cs52wzxZLmGpGmXxcBfjFVPeupdQEiAnEDK81FokgLDdejKP-edu5kmbOuvXDs7jub9JRAABkS6m4Zv7kO7ndsjBpPLbmLF1N92N_dagKUcx2OMA_--FbZejV00-M9IA-QbHiEomsEFF9CuXUnqZ_5Cm5hQDjt7LpZOh6js',
        text: "That's great news, Professor Marcos! Thank you for the update. We've been practicing a lot at home. Will there be a revision class before the midterm?",
        time: '09:42 AM',
        seenByMarcos: true
      },
      {
        id: 'm3',
        senderId: 'marcos',
        senderName: 'Prof. Marcos Rocha',
        senderRole: 'Mathematics - 8th Grade',
        avatarUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCdebz1YUBapetJLNZZSV-kPfsvmnXFNigz2kHtfViv7BHNxjaauWFUjT9A_NkYkyddUrmSlxvyl_v4pJQpfbWcz7HvOKeK0nJpJFXQEe4VjppzQNPwz7J9fVK8WeZNy5RXKtSda3HpzyOCz8G9Xw6AmCCxE1cgVn8V9WSgcq9vBRGUzVJRnEaD6Yb_Yg9CQiXDjNS81ZrBPsf8GCWVrvdEx-BPq1DrcGwcOoe8J0i928Z6US7fhvsie6nlhSn4C62TnFqbA0F2efI',
        text: 'Sure, the test date has been moved to next Friday. Here is the updated study guide for Lucas.',
        time: '10:45 AM',
        attachment: {
          name: 'Midterm_Study_Guide_Math_v2.pdf',
          size: '1.2 MB',
          type: 'PDF Document'
        }
      }
    ]
  },
  {
    id: 'ana_clara',
    name: 'Coordinadora Ana Clara',
    role: 'Coordinadora Ana Clara',
    subject: 'Academic Support',
    avatarUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAz15Wfkph_H6igbnToW6KRgXd87G4vT1AMMEKrUqp19dISPeClRA3zI2y4KxdMwZsCZmuucRaG2HLSrueRI89gYFYBoUmTXT-hAzbKiOPxZhGy4TEkIR7Pj3PMcWdBr4thnpQna_ZdnKMwtRjIF-Vwd5pyQ6F_Z_D2kFenUpDAao1SzNyzUP3FodMmqqvTpxzSPJ1WBVcpccjI8WmO4-uF2A12ld8IHslL8kxlbJox6HIOhDr54FS95QTGX8YVTQtw902faV1Sjzk',
    lastMessage: 'The school trip authorization is ready.',
    time: 'Yesterday',
    online: false,
    active: false,
    messages: [
      {
        id: 'ana1',
        senderId: 'ana_clara',
        senderName: 'Coordinadora Ana Clara',
        senderRole: 'Academic Support',
        avatarUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAz15Wfkph_H6igbnToW6KRgXd87G4vT1AMMEKrUqp19dISPeClRA3zI2y4KxdMwZsCZmuucRaG2HLSrueRI89gYFYBoUmTXT-hAzbKiOPxZhGy4TEkIR7Pj3PMcWdBr4thnpQna_ZdnKMwtRjIF-Vwd5pyQ6F_Z_D2kFenUpDAao1SzNyzUP3FodMmqqvTpxzSPJ1WBVcpccjI8WmO4-uF2A12ld8IHslL8kxlbJox6HIOhDr54FS95QTGX8YVTQtw902faV1Sjzk',
        text: 'The school trip authorization is ready. Please sign and return it.',
        time: 'Yesterday'
      }
    ]
  },
  {
    id: 'ricardo',
    name: 'Prof. Ricardo Oliveira',
    role: 'Prof. Ricardo Oliveira',
    subject: 'Science - Lab Project',
    avatarUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAr2pDw1oC1g7cYpJmSE3Z_bd__Uo0X5mQdvsAx0nJf_GnGvVysvu0qK7sDTBHrTi3JkpK0yAIoOoR_Z5iuOe8faldmIRi4vqHT9awoNo7euEdJg_rfJP1v23Qnxcnm6nKYtGbZPgv-zjSGExPb3H17bCpANb70gnmXqgS1wIVeUHWGNowkWePSfbL8IRI59fE6rJ2YYo4ZLxg8rJiJKi96jN66Mz0YnF-RDUKhMPpPSe9F31TIo3HdZBPRs9-2Jpv33iXBJRJ2MuE',
    lastMessage: 'The materials list is attached below.',
    time: 'Tuesday',
    online: false,
    active: false,
    messages: [
      {
        id: 'ric1',
        senderId: 'ricardo',
        senderName: 'Prof. Ricardo Oliveira',
        senderRole: 'Science - Lab Project',
        avatarUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAr2pDw1oC1g7cYpJmSE3Z_bd__Uo0X5mQdvsAx0nJf_GnGvVysvu0qK7sDTBHrTi3JkpK0yAIoOoR_Z5iuOe8faldmIRi4vqHT9awoNo7euEdJg_rfJP1v23Qnxcnm6nKYtGbZPgv-zjSGExPb3H17bCpANb70gnmXqgS1wIVeUHWGNowkWePSfbL8IRI59fE6rJ2YYo4ZLxg8rJiJKi96jN66Mz0YnF-RDUKhMPpPSe9F31TIo3HdZBPRs9-2Jpv33iXBJRJ2MuE',
        text: 'The materials list is attached below for the volcano laboratory experiment next Tuesday.',
        time: 'Tuesday'
      }
    ]
  }
];

export const mockAssignedClasses: ClassInfo[] = [
  { id: 'math8', code: 'M8', name: '8º Ano - Matemática', room: 'Sala 204', studentsCount: 28 },
  { id: 'phy9', code: 'P9', name: '9º Ano - Física', room: 'Laboratório 1', studentsCount: 24 },
  { id: 'math9', code: 'M9', name: '9º Ano - Matemática', room: 'Sala 205', studentsCount: 30 }
];

export const mockRecentActivity: ActivityItem[] = [
  {
    id: 'act1',
    type: 'warning',
    content: 'Alerta Administrativo: Treinamento de incêndio agendado para as 14:00 de hoje ou amanhã.',
    time: '10 minutos atrás'
  },
  {
    id: 'act2',
    type: 'parent',
    content: 'Mãe de John Doe enviou uma mensagem a respeito do próximo projeto de ciências.',
    time: '1 hora atrás',
    avatarUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBv7FwqxvQQsv-SP_NxunpPiNEt6vSvEsv89SOJdt_7OR8UdrkVC9-rP-IYEK5RS_BswSf2GG2vt_XFs--yGp_okv1SIIMDIjT_KBykz0txVbbIFTLFBLPIIIb5A30nnrDsBc8JLe71ABJHBfMsEBLKh3ZYVxXE8mVu5699FgceM_dOv7zQsdrz8PO4gZsawe3J4d5_qcrkX0NHZmE3IsKdXDyN41A1NzZure2mFfhsdMfvKCv7BX485bd3I9r2GfHuJu4D2GVk5jw',
    authorName: "John Doe's Parent"
  },
  {
    id: 'act3',
    type: 'check',
    content: 'Boletim de presença do 8º Ano de Matemática enviado com sucesso.',
    time: '3 horas atrás'
  }
];
