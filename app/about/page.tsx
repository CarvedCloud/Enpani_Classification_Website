import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About EnPani",
  description:
    "Learn about EnPani, a library of timeless wisdom shared through the discourses of Sri Velukkudi Krishnan Swami.",
};

export default function AboutPage() {
  return (
    <main id="main-content" className="about-page catalogue-page">
      <header className="catalogue-hero">
        <h1 className="catalogue-title">About EnPani</h1>
      </header>

      <article className="about-prose">
        <p>
          EnPani — “My Little Mite” — is a collection of timeless wisdom
          shared through the discourses of Sri Velukkudi Krishnan Swami.
        </p>
        <p>
          Each EnPani is a small offering of knowledge, thought and guidance,
          bringing the wisdom of Sanatana Dharma, our scriptures and our
          Acharyas closer to our everyday lives.
        </p>
        <p>
          Through simple explanations, stories, practical guidance and profound
          insights, these discourses help us understand Dharma, deepen our
          devotion and approach life&apos;s many situations with greater clarity.
        </p>
        <p>
          With thousands of EnPani recordings covering Bhagawan, Bhakti,
          Sanatana Dharma, Sri Vaishnavam, scriptures, temples and traditions,
          family and relationships, personal growth, spiritual living and many
          other aspects of life, this library makes it easy to discover and
          revisit teachings according to one&apos;s interests and needs.
        </p>
        <p className="about-mantra">Discover. Reflect. Practise.</p>
        <p>
          EnPani is more than an archive of recordings. It is intended to be a
          journey of learning and living. Whether you want to understand a
          concept from our scriptures, find guidance for a situation in life,
          learn about our traditions, strengthen your devotion, or simply listen
          to a thought that brings clarity and inspiration, there is always
          something new to discover.
        </p>
        <p>
          Listen to a discourse. Discover a thought. Reflect upon it. And,
          wherever possible, bring that wisdom into life.
        </p>
        <p>
          May these little offerings of wisdom touch hearts, inspire lives and
          help us walk the path of Dharma with greater understanding and
          devotion.
        </p>
      </article>
    </main>
  );
}
