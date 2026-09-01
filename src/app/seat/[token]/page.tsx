import FindYourSeatPublic from "@/components/public/FindYourSeatPublic";

type PageProps = {
  params: Promise<{
    token: string;
  }>;
};

export default async function FindYourSeatPage({ params }: PageProps) {
  const { token } = await params;
  return <FindYourSeatPublic token={token} />;
}
