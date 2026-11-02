import type { PublicAudio } from "@/lib/domain/audio";

export type WrittenSection = {
  id: "english-summary" | "english-transcription" | "tamil-transcription";
  label: string;
  linkLabel: string;
  language: "en" | "ta";
  content: string;
};

export function getWrittenSections(audio: PublicAudio): WrittenSection[] {
  const sections: WrittenSection[] = [
    {
      id: "english-summary",
      label: "English Summary",
      linkLabel: "Read Summary",
      language: "en",
      content: audio.description ?? "",
    },
    {
      id: "english-transcription",
      label: "English Transcription",
      linkLabel: "Read English Transcription",
      language: "en",
      content: audio.englishTranscription ?? "",
    },
    {
      id: "tamil-transcription",
      label: "Tamil Transcription",
      linkLabel: "Read Tamil Transcription",
      language: "ta",
      content: audio.tamilTranscription ?? "",
    },
  ];
  return sections.filter((section) => Boolean(section.content.trim()));
}

export function isReadable(audio: PublicAudio): boolean {
  return Boolean(
    audio.description?.trim() ||
    audio.englishTranscription?.trim() ||
    audio.tamilTranscription?.trim(),
  );
}
