import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase/firebase";
import { defaultStories } from "../data/defaultStories";

interface Story {
  id: string;
  title: string;
  img?: string;
  image?: string;
  excerpt: string;
  content?: string;
}

export default function StoryDetail() {
  const { id } = useParams();
  const [story, setStory] = useState<Story | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStory = async () => {
      if (!id) return;
      try {
        const snap = await getDoc(doc(db, "stories", id));
        if (snap.exists()) {
          setStory({ id: snap.id, ...snap.data() } as Story);
        } else {
          setStory(defaultStories.find((item) => item.id === id) || null);
        }
      } catch {
        setStory(defaultStories.find((item) => item.id === id) || null);
      } finally {
        setLoading(false);
      }
    };
    fetchStory();
  }, [id]);

  if (loading) return <div className="py-20 text-center text-orange-500">Loading story...</div>;
  if (!story) return <div className="py-20 text-center"><p className="text-gray-500">Story not found.</p><Link to="/stories" className="text-orange-500 mt-4 inline-block">Back to stories</Link></div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <Link to="/stories" className="text-orange-500 hover:underline">Back to stories</Link>
      <div className="mt-6 overflow-hidden rounded-2xl bg-white shadow-lg">
        <img src={story.image || story.img} alt={story.title} className="h-80 w-full object-cover" />
        <div className="p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">{story.title}</h1>
          <p className="text-lg text-gray-600 leading-relaxed mb-6">{story.excerpt}</p>
          <p className="text-gray-600 leading-8">{story.content || "More beauty tips and details will be added soon by the admin."}</p>
        </div>
      </div>
    </div>
  );
}