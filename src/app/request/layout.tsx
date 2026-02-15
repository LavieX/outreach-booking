import { Droplets } from "lucide-react";

export const metadata = {
  title: "Program Booking Request - Denver Water Youth Education",
  description:
    "Request a Denver Water Youth Education program for your school.",
};

export default function RequestLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto max-w-3xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600">
              <Droplets className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-semibold text-gray-900">
                Denver Water Youth Education
              </h1>
              <p className="text-sm text-gray-500">
                Program Booking Request
              </p>
            </div>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
        {children}
      </main>
      <footer className="border-t border-gray-200 bg-gray-50">
        <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 lg:px-8">
          <p className="text-center text-sm text-gray-500">
            Questions? Contact us at{" "}
            <a
              href="mailto:youth.ed@denverwater.org"
              className="text-blue-600 hover:underline"
            >
              youth.ed@denverwater.org
            </a>{" "}
            or call{" "}
            <a
              href="tel:303-219-0567"
              className="text-blue-600 hover:underline"
            >
              303-219-0567
            </a>
          </p>
        </div>
      </footer>
    </>
  );
}
