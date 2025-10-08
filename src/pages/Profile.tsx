import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { toast } from "react-hot-toast";
import ComponentCard from "../components/common/ComponentCard";
import Label from "../components/form/Label";
import Input from "../components/form/input/InputField";
import Button from "../components/ui/button/Button";

export default function Profile() {
  const { user, updateProfile, updateMonthlyContribution } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || "",
    email: user?.email || "",
    monthlyContribution: user?.monthlyContribution || 0,
  });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name,
        email: user.email,
        monthlyContribution: user.monthlyContribution || 0,
      });
    }
  }, [user]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleSaveProfile = async () => {
    setIsLoading(true);
    try {
      const result = await updateProfile({
        name: formData.name,
        monthlyContribution: Number(formData.monthlyContribution),
      });

      if (result.success) {
        toast.success("Profile updated successfully!");
        setIsEditing(false);
      } else {
        toast.error(result.error || "Failed to update profile");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateContribution = async () => {
    setIsLoading(true);
    try {
      const result = await updateMonthlyContribution(Number(formData.monthlyContribution));

      if (result.success) {
        toast.success("Monthly contribution updated successfully!");
      } else {
        toast.error(result.error || "Failed to update monthly contribution");
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) return <div>Loading...</div>;

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Profile</h1>
        <Button
          onClick={() => setIsEditing(!isEditing)}
          variant={isEditing ? "outline" : "primary"}
          className="text-sm"
        >
          {isEditing ? "Cancel" : "Edit Profile"}
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-2">
        {/* Personal Information */}
        <ComponentCard title="Personal Information">
          <div className="space-y-4">
            <div>
              <Label>Name</Label>
              <Input
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                disabled={!isEditing}
              />
            </div>

            <div>
              <Label>Email</Label>
              <Input
                name="email"
                value={formData.email}
                disabled={true}
                className="bg-gray-100 dark:bg-gray-800"
              />
            </div>

            {isEditing && (
              <Button onClick={handleSaveProfile} disabled={isLoading} className="w-full">
                {isLoading ? "Saving..." : "Save Changes"}
              </Button>
            )}
          </div>
        </ComponentCard>

        {/* Monthly Contribution */}
        <ComponentCard title="Monthly Contribution">
          <div className="space-y-4">
            <div>
              <Label>Monthly Contribution ($)</Label>
              <Input
                type="number"
                name="monthlyContribution"
                value={formData.monthlyContribution.toString()}
                onChange={(e) => setFormData(prev => ({ ...prev, monthlyContribution: parseFloat(e.target.value) || 0 }))}
                min="0"
                step={0.01}
              />
            </div>

            <div className="text-sm text-gray-600 dark:text-gray-400">
              Total Contributions: ${user.totalContributions?.toFixed(2) || "0.00"}
            </div>

            <Button onClick={handleUpdateContribution} disabled={isLoading} className="w-full">
              {isLoading ? "Updating..." : "Update Contribution"}
            </Button>
          </div>
        </ComponentCard>
      </div>

      {/* Location Information */}
      <ComponentCard title="Location Information" className="lg:col-span-2">
        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
          Location management will be implemented here.
        </div>
      </ComponentCard>
    </div>
  );
}
