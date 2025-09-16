import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  FileText,
  Download,
  Share2,
  MoreVertical,
  Copy,
  ExternalLink,
  Trash2,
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

interface FileCardProps {
  file: File;
  onDelete?: (fileId: string) => void;
}

export const FileCard: React.FC<FileCardProps> = ({ file, onDelete }) => {
  const { addToast } = useToast();
  const [isDownloading, setIsDownloading] = useState(false);
  const [isSharing, setIsSharing] = useState(false);

  const handleDownload = async () => {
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

  const handleShare = async () => {
    try {
      setIsSharing(true);

      // Create a shareable link (you can customize this URL structure)
      const shareableUrl = `${window.location.origin}/shared/${file.id}`;

      if (navigator.share) {
        // Use native share API if available
        await navigator.share({
          title: `PDF: ${file.name}`,
          text: `Check out this PDF document: ${file.name}`,
          url: shareableUrl,
        });

        addToast({
          title: "Shared Successfully",
          description: `${file.name} has been shared.`,
          type: "success",
        });
      } else {
        // Fallback to copying shareable link
        await navigator.clipboard.writeText(shareableUrl);
        addToast({
          title: "Share Link Copied",
          description: "Shareable link has been copied to clipboard.",
          type: "success",
        });
      }
    } catch (error) {
      console.error("Share failed:", error);

      // Fallback to copying direct link
      try {
        await navigator.clipboard.writeText(file.cloudinaryUrl);
        addToast({
          title: "Direct Link Copied",
          description: "File link has been copied to clipboard.",
          type: "success",
        });
      } catch (clipboardError) {
        addToast({
          title: "Share Failed",
          description: "Unable to share or copy the file link.",
          type: "error",
        });
      }
    } finally {
      setIsSharing(false);
    }
  };

  const handleCopyLink = async () => {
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
  };

  const handleOpenInNewTab = () => {
    window.open(file.cloudinaryUrl, "_blank");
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
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <div className="group bg-gray-800/50 border border-gray-700 rounded-xl p-4 hover:bg-gray-800/70 transition-all duration-200 hover:border-cyan-500/30 hover:shadow-lg hover:shadow-cyan-500/10">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center space-x-3 flex-1 min-w-0">
          <div className="w-12 h-12 bg-gradient-to-br from-cyan-500/20 to-purple-500/20 rounded-xl flex items-center justify-center flex-shrink-0">
            <FileText className="h-6 w-6 text-cyan-400" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="text-sm font-semibold text-white truncate group-hover:text-cyan-100 transition-colors">
              {file.name}
            </h3>
            <p className="text-xs text-gray-400 mt-1">
              {formatFileSize(file.size)} • {formatDate(file.uploadedAt)}
            </p>
          </div>
        </div>

        {/* More options dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0 text-gray-400 hover:text-white hover:bg-gray-700/50 opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="w-48 bg-gray-800 border-gray-700"
          >
            <DropdownMenuItem
              onClick={handleOpenInNewTab}
              className="text-gray-300 hover:text-white hover:bg-gray-700/50"
            >
              <ExternalLink className="h-4 w-4 mr-2" />
              Open in New Tab
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={handleCopyLink}
              className="text-gray-300 hover:text-white hover:bg-gray-700/50"
            >
              <Copy className="h-4 w-4 mr-2" />
              Copy Link
            </DropdownMenuItem>
            {onDelete && (
              <DropdownMenuItem
                onClick={() => onDelete(file.id)}
                className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Action buttons */}
      <div className="flex space-x-2">
        <Button
          onClick={handleDownload}
          disabled={isDownloading}
          className="flex-1 bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600 text-white font-medium py-2 px-3 rounded-lg transition-all duration-200 transform hover:scale-[1.02] disabled:opacity-50 disabled:transform-none"
        >
          <Download className="h-4 w-4 mr-2" />
          {isDownloading ? "Downloading..." : "Download"}
        </Button>

        <Button
          onClick={handleShare}
          disabled={isSharing}
          variant="outline"
          className="flex-1 border-gray-600 text-gray-300 hover:text-white hover:bg-gray-700/50 hover:border-cyan-500/50 font-medium py-2 px-3 rounded-lg transition-all duration-200 disabled:opacity-50"
        >
          <Share2 className="h-4 w-4 mr-2" />
          {isSharing ? "Sharing..." : "Share"}
        </Button>
      </div>
    </div>
  );
};
