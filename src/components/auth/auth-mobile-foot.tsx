import Image from "next/image";
import { CreditCard, Recycle, ShieldCheck } from "lucide-react";

/**
 * Mobile-only auth footer: product collage + trust row under the form
 * card (desktop uses AuthBrandPanel instead). Shared by Login/Register.
 */
function AuthMobileFoot() {
  return (
    <div className="mt-8 w-full max-w-md lg:hidden">
      <div aria-hidden="true" className="relative h-44">
        <Image
          src="/images/auth_screen.png"
          alt=""
          fill
          sizes="100vw"
          className="object-contain drop-shadow-xl"
        />
      </div>
      <ul className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-sm font-medium text-foreground">
        <li className="flex items-center gap-1.5 whitespace-nowrap">
          <ShieldCheck className="size-4.5 shrink-0 text-primary" aria-hidden="true" />
          Verified Users
        </li>
        <li className="flex items-center gap-1.5 whitespace-nowrap">
          <CreditCard className="size-4.5 shrink-0 text-primary" aria-hidden="true" />
          Secure Payments
        </li>
        <li className="flex items-center gap-1.5 whitespace-nowrap">
          <Recycle className="size-4.5 shrink-0 text-primary" aria-hidden="true" />
          Sustainable Choice
        </li>
      </ul>
    </div>
  );
}

export { AuthMobileFoot };
