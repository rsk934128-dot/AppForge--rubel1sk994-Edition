import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export function Roadmap() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>অ্যাপটির বর্তমান ক্ষমতা (Current Capabilities)</CardTitle>
          <CardDescription>
            আপনার অ্যাপটি বর্তমানে একটি শক্তিশালী ভিত্তির উপর দাঁড়িয়ে আছে।
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <ul className="list-disc pl-6 space-y-2">
            <li>
              <strong>পূর্ণাঙ্গ লগইন সিস্টেম:</strong> Firebase Authentication ব্যবহার করে ইমেইল/পাসওয়ার্ড এবং গুগল সাইন-ইন এর ব্যবস্থা রয়েছে।
            </li>
            <li>
              <strong>আধুনিক ইউজার ইন্টারফেস (UI):</strong> ShadCN UI এবং Tailwind CSS দিয়ে তৈরি একটি সুন্দর এবং রেসপন্সিভ ডিজাইন।
            </li>
            <li>
              <strong>ড্যাশবোর্ডের টুলস:</strong>
              <ul className="list-circle pl-6 mt-2">
                <li><strong>Live Preview:</strong> অন্য যেকোনো ওয়েবসাইটের লাইভ প্রিভিউ দেখার সুবিধা।</li>
                <li><strong>API Tester:</strong> ডেভেলপারদের জন্য API পরীক্ষা করার একটি কার্যকরী টুল।</li>
                <li><strong>Real-time Logs:</strong> অ্যাপ্লিকেশনের কার্যক্রম লাইভ দেখার একটি ডেমো ব্যবস্থা।</li>
                <li><strong>Usage Reports:</strong> ব্যবহারের রিপোর্ট ডাউনলোড করার সুবিধা।</li>
              </ul>
            </li>
          </ul>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>ভবিষ্যতের সম্ভাব্য ফিচার (Future Features)</CardTitle>
          <CardDescription>
            এই ভিত্তির উপর দাঁড়িয়ে আমরা অ্যাপটিকে আরও অনেক শক্তিশালী করে তুলতে পারি।
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <ul className="list-disc pl-6 space-y-2">
            <li><strong>ডেটাবেস ম্যানেজমেন্ট:</strong> ব্যবহারকারীরা যেন তাদের Firebase Firestore ডেটাবেস সরাসরি ড্যাশবোর্ড থেকে দেখতে ও এডিট করতে পারেন।</li>
            <li><strong>স্বয়ংক্রিয় মনিটরিং:</strong> API-গুলো নির্দিষ্ট সময় পর পর নিজে থেকেই পরীক্ষা করা এবং কোনো সমস্যা হলে ব্যবহারকারীকে সতর্ক করা।</li>
            <li><strong>AI-ভিত্তিক লগ বিশ্লেষণ:</strong> Genkit ব্যবহার করে লগ থেকে নিজে থেকেই ভুল (error) খুঁজে বের করা এবং তার সম্ভাব্য সমাধান দেওয়া।</li>
            <li><strong>টিম ম্যানেজমেন্ট:</strong> অন্য সদস্যদের আমন্ত্রণ জানানো এবং বিভিন্ন অ্যাপে তাদের প্রবেশাধিকার (access) নিয়ন্ত্রণ করা।</li>
            <li><strong>ডিজিটাল প্রোডাক্ট বিক্রির প্ল্যাটফর্ম:</strong> পেমেন্ট গেটওয়ে যুক্ত করে ডিজিটাল প্রোডাক্ট (যেমন: UI কিট, ই-বুক) বিক্রি করার ব্যবস্থা করা।</li>
          </ul>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>অর্থ উপার্জনের উপায় (Monetization Strategies)</CardTitle>
          <CardDescription>
            এই অ্যাপটি থেকে আয় করার অনেক পথ খোলা আছে।
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <ul className="list-disc pl-6 space-y-2">
            <li>
              <strong>ফ্রিমিয়াম মডেল (Freemium Model):</strong> ব্যবহারকারীদের জন্য একটি ফ্রি প্ল্যান এবং টাকার বিনিময়ে আরও বেশি সুবিধা সহ প্রো প্ল্যান অফার করা।
            </li>
            <li>
              <strong>পে-এজ-ইউ-গো (Pay-As-You-Go):</strong> ব্যবহারকারীরা যতটুকু ব্যবহার করবেন (যেমন: প্রতি API কল বা প্রতি GB ডেটা), শুধু ততটুকুর জন্য টাকা দেবেন।
            </li>
            <li>
              <strong>এককালীন বিক্রি (One-time Purchase):</strong> অ্যাপটিকে একটি সফটওয়্যার হিসেবে একবার টাকা দিয়ে সারাজীবনের জন্য বিক্রি করা।
            </li>
            <li>
              <strong>মার্কেটপ্লেস (Marketplace):</strong> অন্য ডেভেলপারদের জন্য তাদের টুলস বিক্রি করার একটি প্ল্যাটফর্ম তৈরি করা এবং প্রতিটি বিক্রয় থেকে কমিশন নেওয়া।
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
