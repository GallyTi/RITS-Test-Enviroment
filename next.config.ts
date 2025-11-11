/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'owuioizbolxffomdkumu.supabase.co', // PRESNE HOSTNAME Z TVOJEJ URL
        port: '',
        pathname: '/storage/v1/object/public/**', // Povolíme všetky verejné obrázky
      },
    ],
  },
};

module.exports = nextConfig;