import { FileImage } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import type { Prescription } from "@/lib/types";

export function PrescriptionCard({ prescription }: { prescription: Prescription }) {
  return (
    <Card>
      <CardContent className="flex flex-col gap-4 p-5 sm:flex-row">
        <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-md bg-secondary text-secondary-foreground">
          {prescription.imagePreviewUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={prescription.imagePreviewUrl} alt="处方图片预览" className="h-full w-full object-cover" />
          ) : (
            <FileImage className="h-9 w-9" />
          )}
        </div>
        <div className="space-y-2">
          <h3 className="text-xl font-semibold">{prescription.title}</h3>
          <p className="text-base text-muted-foreground">
            {prescription.hospitalName || "未填写医院"} · {prescription.platformName || "未填写平台"}
          </p>
          <p className="text-base">医生：{prescription.doctorName || "未填写"}</p>
          <p className="text-base">本次复诊：{prescription.visitDate || "未填写"}</p>
          <p className="text-base">下次复诊：{prescription.nextVisitDate || "未填写"}</p>
          {prescription.notes && <p className="text-base text-muted-foreground">备注：{prescription.notes}</p>}
        </div>
      </CardContent>
    </Card>
  );
}
