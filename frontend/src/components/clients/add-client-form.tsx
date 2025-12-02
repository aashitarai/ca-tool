'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Plus, Loader2 } from 'lucide-react';

const clientSchema = z.object({
  companyName: z.string().min(2, 'Company name must be at least 2 characters'),
  businessType: z.enum(['proprietorship', 'partnership', 'llp', 'private-limited', 'public-limited']),
  contactPerson: z.object({
    name: z.string().min(2, 'Name is required'),
    email: z.string().email('Invalid email'),
    phone: z.string().min(10, 'Phone must be at least 10 digits'),
    designation: z.string().optional(),
  }),
  address: z.object({
    line1: z.string().min(2, 'Address line 1 is required'),
    line2: z.string().optional(),
    city: z.string().min(2, 'City is required'),
    state: z.string().min(2, 'State is required'),
    pincode: z.string().min(6, 'Pincode is required'),
  }),
  registrations: z.object({
    pan: z.string().length(10, 'PAN must be 10 characters').optional().or(z.literal('')),
    gstin: z.string().length(15, 'GSTIN must be 15 characters').optional().or(z.literal('')),
    tan: z.string().length(10, 'TAN must be 10 characters').optional().or(z.literal('')),
  }).optional(),
  status: z.enum(['active', 'inactive', 'prospect']).default('active'),
});

type ClientFormData = z.infer<typeof clientSchema>;

interface AddClientFormProps {
  onSuccess?: () => void;
}

export function AddClientForm({ onSuccess }: AddClientFormProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ClientFormData>({
    resolver: zodResolver(clientSchema),
    defaultValues: {
      status: 'active',
      businessType: 'private-limited',
    },
  });

  const onSubmit = async (data: ClientFormData) => {
    setIsSubmitting(true);
    try {
      // Clean up empty optional fields
      const cleanedData = {
        ...data,
        registrations: data.registrations && {
          pan: data.registrations.pan || undefined,
          gstin: data.registrations.gstin || undefined,
          tan: data.registrations.tan || undefined,
        },
        contactPerson: {
          ...data.contactPerson,
          designation: data.contactPerson.designation || undefined,
        },
        address: {
          ...data.address,
          line2: data.address.line2 || undefined,
        },
      };

      const response = await api.post('/clients', cleanedData);

      // Success - close modal and refresh
      setOpen(false);
      reset();

      // Call onSuccess callback if provided, otherwise navigate to client details
      if (onSuccess) {
        onSuccess();
      } else {
        router.push(`/clients/${response.data.data.client._id}`);
      }
    } catch (error: any) {
      console.error('Error creating client:', error);
      alert(error.response?.data?.message || 'Failed to create client');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-indigo-600 hover:bg-indigo-700">
          <Plus className="w-4 h-4 mr-2" />
          Add Client
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add New Client</DialogTitle>
          <DialogDescription>
            Enter client details to create a new client profile
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 mt-4">
          {/* Company Information */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-slate-900">Company Information</h3>

            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <Label htmlFor="companyName">Company Name *</Label>
                <Input
                  id="companyName"
                  {...register('companyName')}
                  placeholder="ABC Private Limited"
                  className={errors.companyName ? 'border-red-500' : ''}
                />
                {errors.companyName && (
                  <p className="text-xs text-red-500 mt-1">{errors.companyName.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="businessType">Business Type *</Label>
                <select
                  id="businessType"
                  {...register('businessType')}
                  className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm ring-offset-white file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <option value="proprietorship">Proprietorship</option>
                  <option value="partnership">Partnership</option>
                  <option value="llp">LLP</option>
                  <option value="private-limited">Private Limited</option>
                  <option value="public-limited">Public Limited</option>
                </select>
                {errors.businessType && (
                  <p className="text-xs text-red-500 mt-1">{errors.businessType.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="status">Status *</Label>
                <select
                  id="status"
                  {...register('status')}
                  className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm ring-offset-white file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="prospect">Prospect</option>
                </select>
              </div>
            </div>
          </div>

          {/* Contact Person */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-slate-900">Contact Person</h3>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="contactPerson.name">Name *</Label>
                <Input
                  id="contactPerson.name"
                  {...register('contactPerson.name')}
                  placeholder="Rajesh Kumar"
                  className={errors.contactPerson?.name ? 'border-red-500' : ''}
                />
                {errors.contactPerson?.name && (
                  <p className="text-xs text-red-500 mt-1">{errors.contactPerson.name.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="contactPerson.designation">Designation</Label>
                <Input
                  id="contactPerson.designation"
                  {...register('contactPerson.designation')}
                  placeholder="Director"
                />
              </div>

              <div>
                <Label htmlFor="contactPerson.email">Email *</Label>
                <Input
                  id="contactPerson.email"
                  type="email"
                  {...register('contactPerson.email')}
                  placeholder="rajesh@abc.com"
                  className={errors.contactPerson?.email ? 'border-red-500' : ''}
                />
                {errors.contactPerson?.email && (
                  <p className="text-xs text-red-500 mt-1">{errors.contactPerson.email.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="contactPerson.phone">Phone *</Label>
                <Input
                  id="contactPerson.phone"
                  {...register('contactPerson.phone')}
                  placeholder="9876543210"
                  className={errors.contactPerson?.phone ? 'border-red-500' : ''}
                />
                {errors.contactPerson?.phone && (
                  <p className="text-xs text-red-500 mt-1">{errors.contactPerson.phone.message}</p>
                )}
              </div>
            </div>
          </div>

          {/* Address */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-slate-900">Address</h3>

            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <Label htmlFor="address.line1">Address Line 1 *</Label>
                <Input
                  id="address.line1"
                  {...register('address.line1')}
                  placeholder="123 Business Park, Andheri East"
                  className={errors.address?.line1 ? 'border-red-500' : ''}
                />
                {errors.address?.line1 && (
                  <p className="text-xs text-red-500 mt-1">{errors.address.line1.message}</p>
                )}
              </div>

              <div className="col-span-2">
                <Label htmlFor="address.line2">Address Line 2</Label>
                <Input
                  id="address.line2"
                  {...register('address.line2')}
                  placeholder="Near Metro Station"
                />
              </div>

              <div>
                <Label htmlFor="address.city">City *</Label>
                <Input
                  id="address.city"
                  {...register('address.city')}
                  placeholder="Mumbai"
                  className={errors.address?.city ? 'border-red-500' : ''}
                />
                {errors.address?.city && (
                  <p className="text-xs text-red-500 mt-1">{errors.address.city.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="address.state">State *</Label>
                <Input
                  id="address.state"
                  {...register('address.state')}
                  placeholder="Maharashtra"
                  className={errors.address?.state ? 'border-red-500' : ''}
                />
                {errors.address?.state && (
                  <p className="text-xs text-red-500 mt-1">{errors.address.state.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="address.pincode">Pincode *</Label>
                <Input
                  id="address.pincode"
                  {...register('address.pincode')}
                  placeholder="400001"
                  className={errors.address?.pincode ? 'border-red-500' : ''}
                />
                {errors.address?.pincode && (
                  <p className="text-xs text-red-500 mt-1">{errors.address.pincode.message}</p>
                )}
              </div>
            </div>
          </div>

          {/* Registrations */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-slate-900">Registrations (Optional)</h3>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="registrations.pan">PAN</Label>
                <Input
                  id="registrations.pan"
                  {...register('registrations.pan')}
                  placeholder="ABCDE1234F"
                  maxLength={10}
                  className={errors.registrations?.pan ? 'border-red-500' : ''}
                />
                {errors.registrations?.pan && (
                  <p className="text-xs text-red-500 mt-1">{errors.registrations.pan.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="registrations.gstin">GSTIN</Label>
                <Input
                  id="registrations.gstin"
                  {...register('registrations.gstin')}
                  placeholder="27ABCDE1234F1Z5"
                  maxLength={15}
                  className={errors.registrations?.gstin ? 'border-red-500' : ''}
                />
                {errors.registrations?.gstin && (
                  <p className="text-xs text-red-500 mt-1">{errors.registrations.gstin.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="registrations.tan">TAN</Label>
                <Input
                  id="registrations.tan"
                  {...register('registrations.tan')}
                  placeholder="ABCD12345E"
                  maxLength={10}
                  className={errors.registrations?.tan ? 'border-red-500' : ''}
                />
                {errors.registrations?.tan && (
                  <p className="text-xs text-red-500 mt-1">{errors.registrations.tan.message}</p>
                )}
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="bg-indigo-600 hover:bg-indigo-700"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4 mr-2" />
                  Create Client
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
