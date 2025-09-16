import React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Folder, Trash2, Edit } from "lucide-react";

interface Folder {
  id: string;
  name: string;
  userId: string;
  createdAt: any;
}

interface FolderCardProps {
  folder: Folder;
}

export const FolderCard: React.FC<FolderCardProps> = ({ folder }) => {
  const handleEdit = () => {
    // TODO: Implement edit functionality
    console.log("Edit folder:", folder.id);
  };

  const handleDelete = () => {
    // TODO: Implement delete functionality
    console.log("Delete folder:", folder.id);
  };

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <Folder className="h-8 w-8 text-primary" />
          <div className="flex space-x-1">
            <Button size="sm" variant="ghost" onClick={handleEdit}>
              <Edit className="h-4 w-4" />
            </Button>
            <Button size="sm" variant="ghost" onClick={handleDelete}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
        <CardTitle className="text-sm font-medium">{folder.name}</CardTitle>
      </CardHeader>
    </Card>
  );
};
