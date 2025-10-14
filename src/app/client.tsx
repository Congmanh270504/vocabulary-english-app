"use client";
import { AppSidebar } from "@/components/nav-bar/app-sidebar";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Separator } from "@/components/ui/separator";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { usePathname } from "next/navigation";

export default function Client({ children }: { children: React.ReactNode }) {
  const pathName = usePathname();
  const pathArray = pathName.split("/").slice(1);
  const breadcrumbItems = pathArray.reduce<string[]>((acc, item, index) => {
    const url = `${acc[index - 1] || ""}/${item}`;
    acc.push(url);
    return acc;
  }, []);
  const truncate = (str: string, max = 10) =>
    str.length > max ? `${str.slice(0, max)}...` : str;
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
          <div className="flex items-center gap-2 px-4">
            <SidebarTrigger className="-ml-1" />
            <Separator
              orientation="vertical"
              className="mr-2 data-[orientation=vertical]:h-4"
            />
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem className="hidden md:block">
                  <BreadcrumbLink href="/">Dashboard</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator className="hidden md:block" />
                {breadcrumbItems.map((url, index) => (
                  <div key={index} className="flex items-center">
                    <BreadcrumbItem>
                      {index !== breadcrumbItems.length - 1 ? (
                        <BreadcrumbLink href={url} className="capitalize">
                          {truncate(pathArray[index], 10)}
                        </BreadcrumbLink>
                      ) : (
                        <BreadcrumbPage className="capitalize">
                          {truncate(pathArray[index], 10)}
                        </BreadcrumbPage>
                      )}
                    </BreadcrumbItem>
                    {index !== pathArray.length - 1 && (
                      <BreadcrumbSeparator className="hidden md:block" />
                    )}
                  </div>
                ))}
              </BreadcrumbList>
            </Breadcrumb>
          </div>
        </header>
        <div className="w-full h-full">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}
