import type { Metadata } from "next";
import { liveLibraryRepository } from "@/lib/data/live-library-repository";
import { introductionVideo } from "@/lib/videos/sheet-videos";
import { VideoGallery } from "@/components/videos/video-gallery";
import { MediaAssets } from "@/components/videos/media-directory";
import { mediaIntroduction } from "@/lib/videos/sheet-media";
import { DiscoursesInvitation } from "@/components/layout/discourses-invitation";

export const metadata: Metadata = {
  title: "About EnPani",
  description:
    "Learn about EnPani, a library of timeless wisdom shared through the discourses of Sri Velukkudi Krishnan Swami.",
};

export default async function AboutPage() {
  const { videos = [], media } = await liveLibraryRepository.get();
  const introduction = media?.modern ? undefined : introductionVideo(videos);
  const mediaIntro = media?.modern
    ? mediaIntroduction(media.groups)
    : undefined;
  return (
    <main id="main-content" className="about-page catalogue-page">
      <header className="catalogue-hero">
        <h1 className="catalogue-title">About EnPani</h1>
        <p className="catalogue-intro">
          <em>Our Humble Offering at Swami&apos;s Lotus Feet</em>
        </p>
      </header>

      {(introduction || mediaIntro) && (
        <section
          className="video-directory-section about-introduction"
          aria-labelledby="about-library-video"
        >
          <h2 id="about-library-video" className="section-heading">
            Library Introduction
          </h2>
          {mediaIntro ? (
            <MediaAssets item={mediaIntro} />
          ) : (
            introduction && <VideoGallery videos={[introduction]} />
          )}
        </section>
      )}

      <article className="about-prose">
        <section aria-labelledby="about-timeless-wisdom">
          <h2 id="about-timeless-wisdom">
            EnPani — A Treasure of Timeless Wisdom
          </h2>
          <p>
            EnPani, meaning “My Little Mite,” is a beautiful offering of
            spiritual wisdom by <strong>Sri Velukkudi Krishnan Swami.</strong>
          </p>
          <p>
            Through these short discourses, Swami has been guiding us on
            countless aspects of life, bringing the timeless wisdom of our
            scriptures, Acharyas and Sanatana Dharma closer to our everyday
            experiences.
          </p>
          <p>
            From Bhagavad Gita, Ramayanam, Bhagavatam and Divya Prabandham to
            questions about family, relationships, values, devotion, traditions
            and spiritual growth, EnPani offers something meaningful for
            everyone.
          </p>
          <p>
            What makes these discourses particularly special is Swami&apos;s
            ability to explain even profound spiritual truths in a simple,
            practical and relatable manner.
          </p>
          <p>
            With EnPani reaching the remarkable milestone of{" "}
            <strong>4,000 episodes</strong>, we are reminded of how blessed we
            are to receive this continuous guidance from Swami.
          </p>
        </section>
        <section aria-labelledby="about-kainkaryam">
          <h2 id="about-kainkaryam">Our Little Kainkaryam</h2>
          <p>
            We feel immensely blessed to have the opportunity to listen to and
            learn from Swami&apos;s discourses.
          </p>
          <p>
            With heartfelt gratitude, we have made a small attempt to organise
            these invaluable EnPanis into categories, subcategories and curated
            collections, so that everyone can explore them more easily and find
            guidance on topics of their interest.
          </p>
          <p>
            Just as the little squirrel offered its humble contribution to Sri
            Rama&apos;s great endeavour, we too wish to offer this small effort
            in whatever way we can.
          </p>
          <p>
            This is our little <em>kainkaryam</em>, undertaken with gratitude
            and devotion.
          </p>
          <p>
            Our hope is that this website will help more people discover
            Swami&apos;s teachings, revisit them whenever needed, reflect upon
            them and gradually bring them into practice.
          </p>
        </section>
        <section aria-labelledby="about-explore">
          <h2 id="about-explore">Explore, Reflect and Practise</h2>
          <p>Through this website, visitors can:</p>
          <ul>
            <li>Explore EnPanis by topic, category or keyword.</li>
            <li>Discover related discourses through curated collections.</li>
            <li>Read available summaries and transcriptions.</li>
            <li>
              Listen, reflect and revisit Swami&apos;s teachings at their own
              pace.
            </li>
          </ul>
          <p>
            We hope this humble effort will be useful to those beginning their
            spiritual journey as well as those wishing to deepen their
            understanding.
          </p>
        </section>
        <section aria-labelledby="about-gratitude">
          <h2 id="about-gratitude">An Offering of Gratitude</h2>
          <p>
            Whatever little we have attempted is possible only because of the
            immense treasure of knowledge Swami has so compassionately shared
            with us.
          </p>
          <p>
            We offer this humble effort at the lotus feet of Sri Velukkudi
            Krishnan Swami, with heartfelt gratitude and prayers for his
            blessings.
          </p>
          <p>
            May this small kainkaryam help more people benefit from Swami&apos;s
            invaluable teachings.
          </p>
        </section>
        <section aria-labelledby="about-suggestions">
          <h2 id="about-suggestions">We Welcome Your Suggestions</h2>
          <p>
            This is an ongoing effort, and we are continuously working to
            improve the organisation and accessibility of the EnPani library.
          </p>
          <p>
            We would be grateful to receive your suggestions, corrections and
            ideas for improvement.
          </p>
          <p>
            Please share your feedback through the contact email address
            provided on this website.
          </p>
          <p>
            Your suggestions will help us make this little effort more useful to
            everyone.
          </p>
        </section>
        <section aria-labelledby="about-disclaimer">
          <h2 id="about-disclaimer">Disclaimer</h2>
          <p>
            This website is an independent initiative undertaken out of personal
            interest and devotion. It is not an official website of, or
            affiliated with or endorsed by, Velukkudi Discourses or its
            associated organisations.
          </p>
          <p>
            All credit for the original discourses and teachings belongs to
            Swami.
          </p>
        </section>
        <hr />
        <div className="about-closing">
          <p>
            <em>With gratitude, at Swami&apos;s lotus feet.</em>
          </p>
          <p>
            <em>
              A little effort to make a vast treasure of wisdom easier to
              explore.
            </em>
          </p>
        </div>
        <hr />
      </article>
      <DiscoursesInvitation />
    </main>
  );
}
