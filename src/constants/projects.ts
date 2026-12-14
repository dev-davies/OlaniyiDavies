import type { Project } from '@/types/project';
import { Zap, CreditCard, Gamepad2, GraduationCap, TrendingUp, QrCode } from 'lucide-vue-next';

// Import Project Images
import ariyaImg from '@/assets/images/projects/Ariya_HUB.webp';
import novelSolarImg from '@/assets/images/projects/novelsolar.com_.webp';
import primePayImg from '@/assets/images/projects/www.prime-pay.africa_.webp';
import zitraImg from '@/assets/images/projects/www.zitrainvestments.com_.webp';
import academyImg from '@/assets/images/projects/Novel-academy.webp';
import solarProductExchangeImg from '@/assets/images/projects/solarproductexchange.com.webp';
import qrgodImg from '@/assets/images/projects/qrgod.webp';

export const projects: Project[] = [
  {
    id: 7,
    title: 'QR God',
    description: 'Dynamic, full-stack QR Code Generator. Features URL shortening, auto-expiring hosted messages, custom colors, and smart logo embedding.',
    image: qrgodImg,
    imageWidth: 1280,
    imageHeight: 679,
    tags: ['Nuxt 3', 'Tailwind CSS', 'Redis', 'Serverless'],
    link: 'https://qrgod.vercel.app',
    icon: QrCode
  },
  {
    id: 1,
    title: 'Ariya',
    description: 'A premium, high-energy party game collection built for friends, vibes, and plenty of "gist". Features Dat Tin, Imposter, Gidigidi, and Gbe Body.',
    image: ariyaImg,
    imageWidth: 1280,
    imageHeight: 644,
    tags: ['Nuxt 3', 'PWA', 'Vanilla CSS', 'Custom SVG'],
    link: 'https://ariya-three.vercel.app/',
    icon: Gamepad2
  },
  {
    id: 2,
    title: 'Novel Solar',
    description: 'Corporate website for a leading renewable energy provider. Features service showcases, dynamic content, and lead generation forms.',
    image: novelSolarImg,
    imageWidth: 1280,
    imageHeight: 805,
    tags: ['Corporate', 'Energy', 'Responsive', 'Lead Gen'],
    link: 'https://novelsolar.com',
    icon: Zap
  },
  {
    id: 3,
    title: 'PrimePay',
    description: 'Modern fintech solution for seamless payment processing. Focused on security, speed, and user experience in the African market.',
    image: primePayImg,
    imageWidth: 1280,
    imageHeight: 792,
    tags: ['Fintech', 'Payments', 'Security', 'Dashboard'],
    link: 'https://www.prime-pay.africa',
    icon: CreditCard
  },
  {
    id: 4,
    title: 'Zitra Investments',
    description: 'Investment management platform offering tailored financial growth strategies. Clean, trustworthy design for financial services.',
    image: zitraImg,
    imageWidth: 1280,
    imageHeight: 890,
    tags: ['Finance', 'Investment', 'Real-time Data'],
    link: 'https://www.zitrainvestments.com',
    icon: TrendingUp
  },
  {
    id: 5,
    title: 'Novel Academy',
    description: 'An energy and tech training academy platform. Empowering the next generation of solar engineers and tech talent. LMS currently in development.',
    image: academyImg,
    imageWidth: 1280,
    imageHeight: 624,
    tags: ['Nuxt', 'Node.js (Nitro)', 'Turso'],
    link: 'https://novel-academy.com',
    status: 'LMS In Development',
    icon: GraduationCap
  },
  {
    id: 6,
    title: 'Solar Product Exchange',
    description: 'E-commerce platform for premium, tested Tokunbo solar batteries and inverters, offering affordable 24/7 power solutions.',
    image: solarProductExchangeImg,
    imageWidth: 1280,
    imageHeight: 633,
    tags: ['E-commerce', 'Nuxt 3', 'Vue.js', 'Headless WP'],
    link: 'https://solarproductexchange.com',
    icon: Zap
  }
];
