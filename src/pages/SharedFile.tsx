import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  FileText,
  Download,
  ArrowLeft,
  ExternalLink,
  Copy,
  AlertCircle,
} from "lucide-react";
import { useToast } from "@/components/ui/toast";

interface File {
  id: string;
  name: string;
  size: number;
  uploadedAt: any;
  folderId: string | null;
  cloudinaryUrl: string;
  publicId: string;
  userId: string;
}

export const SharedFile: React.FC = () => {
  const { fileId } = useParams<{ fileId: string }>();
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  useEffect(() => {
    const fetchFile = async () => {
      if (!fileId) {
        setError("File ID not provided");
        setLoading(false);
        return;
      }

      try {
        const fileDoc = await getDoc(doc(db, "files", fileId));

        if (!fileDoc.exists()) {
          setError("File not found or has been deleted");
          setLoading(false);
          return;
        }

        const fileData = {
          id: fileDoc.id,
          ...fileDoc.data(),
        } as File;

        setFile(fileData);
      } catch (err) {
        console.error("Error fetching file:", err);
        setError("Failed to load file");
      } finally {
        setLoading(false);
      }
    };

    fetchFile();
  }, [fileId]);

  const handleDownload = async () => {
    if (!file) return;

    try {
      setIsDownloading(true);

      // Fetch the file from Cloudinary
      const response = await fetch(file.cloudinaryUrl);
      if (!response.ok) {
        throw new Error("Failed to fetch file");
      }

      // Get the blob data
      const blob = await response.blob();

      // Create a blob URL and download
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = file.name;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      // Clean up the blob URL
      window.URL.revokeObjectURL(blobUrl);

      addToast({
        title: "Download Complete",
        description: `${file.name} has been downloaded successfully.`,
        type: "success",
      });
    } catch (error) {
      console.error("Download failed:", error);

      // Fallback: try direct link download
      try {
        const link = document.createElement("a");
        link.href = file.cloudinaryUrl;
        link.download = file.name;
        link.target = "_blank";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        addToast({
          title: "Download Started",
          description: `${file.name} download initiated.`,
          type: "success",
        });
      } catch (fallbackError) {
        addToast({
          title: "Download Failed",
          description: "Failed to download the file. Please try again.",
          type: "error",
        });
      }
    } finally {
      setIsDownloading(false);
    }
  };

  const handleOpenInNewTab = () => {
    if (file) {
      window.open(file.cloudinaryUrl, "_blank");
    }
  };

  const handleCopyLink = async () => {
    if (file) {
      try {
        await navigator.clipboard.writeText(file.cloudinaryUrl);
        addToast({
          title: "Link Copied",
          description: "File link has been copied to clipboard.",
          type: "success",
        });
      } catch (error) {
        addToast({
          title: "Copy Failed",
          description: "Failed to copy the link. Please try again.",
          type: "error",
        });
      }
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const formatDate = (date: any) => {
    const uploadDate = date?.toDate ? date.toDate() : new Date(date);
    return uploadDate.toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-300">Loading file...</p>
        </div>
      </div>
    );
  }

  if (error || !file) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <Card className="w-full max-w-md glass-card border-red-500/20">
          <CardHeader className="text-center">
            <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="h-8 w-8 text-red-400" />
            </div>
            <CardTitle className="text-red-400">File Not Found</CardTitle>
            <CardDescription className="text-gray-300">
              {error ||
                "The file you're looking for doesn't exist or has been deleted."}
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <Button
              onClick={() => navigate("/")}
              className="bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600 text-white"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Go Home
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-cyan-500/5 rounded-full blur-3xl animate-pulse-slow"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-500/5 rounded-full blur-3xl animate-pulse-slow"></div>
      </div>

      <div className="relative z-10 min-h-screen flex items-center justify-center p-4">
        <Card className="w-full max-w-2xl glass-card">
          <CardHeader className="text-center pb-6">
            <div className="mx-auto w-20 h-20 bg-gradient-to-br from-cyan-500 to-purple-500 rounded-2xl flex items-center justify-center mb-6 neon-glow">
              <FileText className="w-10 h-10 text-white" />
            </div>
            <CardTitle className="text-2xl font-bold text-white mb-2">
              {file.name}
            </CardTitle>
            <CardDescription className="text-gray-300 text-lg">
              Shared PDF Document
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* File Info */}
            <div className="bg-gray-800/50 rounded-xl p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <h4 className="text-sm font-semibold text-gray-400 mb-1">
                    File Size
                  </h4>
                  <p className="text-white">{formatFileSize(file.size)}</p>
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-gray-400 mb-1">
                    Uploaded
                  </h4>
                  <p className="text-white">{formatDate(file.uploadedAt)}</p>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                onClick={handleDownload}
                disabled={isDownloading}
                className="flex-1 bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600 text-white font-semibold py-3 rounded-xl transition-all duration-200 transform hover:scale-[1.02] neon-glow disabled:opacity-50 disabled:transform-none"
              >
                <Download className="h-5 w-5 mr-2" />
                {isDownloading ? "Downloading..." : "Download PDF"}
              </Button>

              <Button
                onClick={handleOpenInNewTab}
                variant="outline"
                className="flex-1 border-gray-600 text-gray-300 hover:text-white hover:bg-gray-700/50 hover:border-cyan-500/50 font-semibold py-3 rounded-xl transition-all duration-200"
              >
                <ExternalLink className="h-5 w-5 mr-2" />
                Open in New Tab
              </Button>

              <Button
                onClick={handleCopyLink}
                variant="outline"
                className="flex-1 border-gray-600 text-gray-300 hover:text-white hover:bg-gray-700/50 hover:border-cyan-500/50 font-semibold py-3 rounded-xl transition-all duration-200"
              >
                <Copy className="h-5 w-5 mr-2" />
                Copy Link
              </Button>
            </div>

            {/* Back Button */}
            <div className="text-center pt-4">
              <Button
                onClick={() => navigate("/")}
                variant="ghost"
                className="text-gray-400 hover:text-white hover:bg-gray-700/50"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Home
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
