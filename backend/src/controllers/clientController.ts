import { Request, Response } from 'express';
import Client from '../models/Client';
import {
  createClientSchema,
  updateClientSchema,
  addDSCSchema,
  addLicenseSchema,
  addPortalSchema,
  clientFilterSchema,
  validateClientData,
} from '../utils/clientValidation';
import { logger } from '../utils/logger';
import { uploadToCloudinary } from '../utils/cloudinaryUpload';

// @desc    Create new client
// @route   POST /api/v1/clients
// @access  Private (manager, admin, partner)
export const createClient = async (req: Request, res: Response) => {
  try {
    // Validate request data
    const validation = validateClientData(createClientSchema, req.body);
    if (!validation.success) {
      return res.status(400).json({
        status: 'error',
        message: 'Validation failed',
        errors: validation.errors,
      });
    }

    // Create client
    const client = await Client.create(validation.data);

    logger.info(`New client created: ${client.companyName}`);

    res.status(201).json({
      status: 'success',
      data: {
        client,
      },
    });
  } catch (error: any) {
    logger.error('Error creating client:', error);
    res.status(500).json({
      status: 'error',
      message: error.message || 'Error creating client',
    });
  }
};

// @desc    Get all clients with filters
// @route   GET /api/v1/clients
// @access  Private
export const getAllClients = async (req: Request, res: Response) => {
  try {
    // Validate query parameters
    const validation = validateClientData(clientFilterSchema, req.query);
    if (!validation.success) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid query parameters',
        errors: validation.errors,
      });
    }

    const {
      status = 'all',
      businessType = 'all',
      search = '',
      page = '1',
      limit = '10',
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = validation.data as any;

    // Build query
    const query: any = {};

    // Status filter
    if (status !== 'all') {
      query.status = status;
    }

    // Business type filter
    if (businessType !== 'all') {
      query.businessType = businessType;
    }

    // Search filter
    if (search) {
      query.$or = [
        { companyName: { $regex: search, $options: 'i' } },
        { 'contactPerson.name': { $regex: search, $options: 'i' } },
        { 'contactPerson.email': { $regex: search, $options: 'i' } },
        { 'registrations.pan': { $regex: search, $options: 'i' } },
        { 'registrations.gstin': { $regex: search, $options: 'i' } },
      ];
    }

    // Pagination
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    // Sort
    const sortOptions: any = {};
    sortOptions[sortBy] = sortOrder === 'asc' ? 1 : -1;

    // Execute query
    const clients = await Client.find(query)
      .sort(sortOptions)
      .skip(skip)
      .limit(limitNum)
      .populate('groupId', 'groupName groupId');

    // Get total count
    const total = await Client.countDocuments(query);

    res.status(200).json({
      status: 'success',
      data: {
        clients,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum),
        },
      },
    });
  } catch (error: any) {
    logger.error('Error fetching clients:', error);
    res.status(500).json({
      status: 'error',
      message: error.message || 'Error fetching clients',
    });
  }
};

// @desc    Get single client by ID
// @route   GET /api/v1/clients/:id
// @access  Private
export const getClientById = async (req: Request, res: Response) => {
  try {
    const client = await Client.findById(req.params.id)
      .populate('groupId', 'groupName groupId')
      .populate('documents.uploadedBy', 'firstName lastName');

    if (!client) {
      return res.status(404).json({
        status: 'error',
        message: 'Client not found',
      });
    }

    res.status(200).json({
      status: 'success',
      data: {
        client,
      },
    });
  } catch (error: any) {
    logger.error('Error fetching client:', error);
    res.status(500).json({
      status: 'error',
      message: error.message || 'Error fetching client',
    });
  }
};

// @desc    Update client
// @route   PUT /api/v1/clients/:id
// @access  Private (manager, admin, partner)
export const updateClient = async (req: Request, res: Response) => {
  try {
    // Validate request data
    const validation = validateClientData(updateClientSchema, req.body);
    if (!validation.success) {
      return res.status(400).json({
        status: 'error',
        message: 'Validation failed',
        errors: validation.errors,
      });
    }

    const client = await Client.findByIdAndUpdate(req.params.id, validation.data, {
      new: true,
      runValidators: true,
    });

    if (!client) {
      return res.status(404).json({
        status: 'error',
        message: 'Client not found',
      });
    }

    logger.info(`Client updated: ${client.companyName}`);

    res.status(200).json({
      status: 'success',
      data: {
        client,
      },
    });
  } catch (error: any) {
    logger.error('Error updating client:', error);
    res.status(500).json({
      status: 'error',
      message: error.message || 'Error updating client',
    });
  }
};

// @desc    Delete client
// @route   DELETE /api/v1/clients/:id
// @access  Private (admin, partner)
export const deleteClient = async (req: Request, res: Response) => {
  try {
    const client = await Client.findByIdAndDelete(req.params.id);

    if (!client) {
      return res.status(404).json({
        status: 'error',
        message: 'Client not found',
      });
    }

    logger.info(`Client deleted: ${client.companyName}`);

    res.status(200).json({
      status: 'success',
      message: 'Client deleted successfully',
    });
  } catch (error: any) {
    logger.error('Error deleting client:', error);
    res.status(500).json({
      status: 'error',
      message: error.message || 'Error deleting client',
    });
  }
};

// @desc    Add DSC to client
// @route   POST /api/v1/clients/:id/dsc
// @access  Private
export const addDSC = async (req: Request, res: Response) => {
  try {
    const client = await Client.findById(req.params.id);

    if (!client) {
      return res.status(404).json({
        status: 'error',
        message: 'Client not found',
      });
    }

    // Add DSC
    client.dsc.push(req.body);
    await client.save();

    logger.info(`DSC added to client: ${client.companyName}`);

    res.status(200).json({
      status: 'success',
      data: {
        client,
      },
    });
  } catch (error: any) {
    logger.error('Error adding DSC:', error);
    res.status(500).json({
      status: 'error',
      message: error.message || 'Error adding DSC',
    });
  }
};

// @desc    Update DSC
// @route   PUT /api/v1/clients/:id/dsc/:dscId
// @access  Private
export const updateDSC = async (req: Request, res: Response) => {
  try {
    const client = await Client.findById(req.params.id);

    if (!client) {
      return res.status(404).json({
        status: 'error',
        message: 'Client not found',
      });
    }

    // Find and update DSC
    const dscIndex = client.dsc.findIndex(
      (d: any) => d._id.toString() === req.params.dscId
    );

    if (dscIndex === -1) {
      return res.status(404).json({
        status: 'error',
        message: 'DSC not found',
      });
    }

    // Update DSC fields
    Object.assign(client.dsc[dscIndex], req.body);
    await client.save();

    logger.info(`DSC updated for client: ${client.companyName}`);

    res.status(200).json({
      status: 'success',
      data: {
        client,
      },
    });
  } catch (error: any) {
    logger.error('Error updating DSC:', error);
    res.status(500).json({
      status: 'error',
      message: error.message || 'Error updating DSC',
    });
  }
};

// @desc    Get expiring DSCs
// @route   GET /api/v1/clients/dsc/expiring
// @access  Private
export const getExpiringDSCs = async (req: Request, res: Response) => {
  try {
    const daysThreshold = parseInt(req.query.days as string) || 30;
    const thresholdDate = new Date();
    thresholdDate.setDate(thresholdDate.getDate() + daysThreshold);

    const clients = await Client.find({
      'dsc.expiryDate': { $lte: thresholdDate, $gte: new Date() },
    }).select('companyName contactPerson dsc');

    // Filter DSCs that are expiring
    const expiringDSCs = clients.map((client) => ({
      client: {
        id: client._id,
        name: client.companyName,
        contact: client.contactPerson,
      },
      dscs: client.dsc.filter((dsc: any) => {
        const expiryDate = new Date(dsc.expiryDate);
        return expiryDate <= thresholdDate && expiryDate >= new Date();
      }),
    }));

    res.status(200).json({
      status: 'success',
      data: {
        expiringDSCs,
      },
    });
  } catch (error: any) {
    logger.error('Error fetching expiring DSCs:', error);
    res.status(500).json({
      status: 'error',
      message: error.message || 'Error fetching expiring DSCs',
    });
  }
};

// @desc    Add License to client
// @route   POST /api/v1/clients/:id/licenses
// @access  Private
export const addLicense = async (req: Request, res: Response) => {
  try {
    const client = await Client.findById(req.params.id);

    if (!client) {
      return res.status(404).json({
        status: 'error',
        message: 'Client not found',
      });
    }

    // Add license
    client.licenses.push(req.body);
    await client.save();

    logger.info(`License added to client: ${client.companyName}`);

    res.status(200).json({
      status: 'success',
      data: {
        client,
      },
    });
  } catch (error: any) {
    logger.error('Error adding license:', error);
    res.status(500).json({
      status: 'error',
      message: error.message || 'Error adding license',
    });
  }
};

// @desc    Update License
// @route   PUT /api/v1/clients/:id/licenses/:licenseId
// @access  Private
export const updateLicense = async (req: Request, res: Response) => {
  try {
    const client = await Client.findById(req.params.id);

    if (!client) {
      return res.status(404).json({
        status: 'error',
        message: 'Client not found',
      });
    }

    // Find and update license
    const licenseIndex = client.licenses.findIndex(
      (l: any) => l._id.toString() === req.params.licenseId
    );

    if (licenseIndex === -1) {
      return res.status(404).json({
        status: 'error',
        message: 'License not found',
      });
    }

    // Update license fields
    Object.assign(client.licenses[licenseIndex], req.body);
    await client.save();

    logger.info(`License updated for client: ${client.companyName}`);

    res.status(200).json({
      status: 'success',
      data: {
        client,
      },
    });
  } catch (error: any) {
    logger.error('Error updating license:', error);
    res.status(500).json({
      status: 'error',
      message: error.message || 'Error updating license',
    });
  }
};

// @desc    Get expiring licenses
// @route   GET /api/v1/clients/licenses/expiring
// @access  Private
export const getExpiringLicenses = async (req: Request, res: Response) => {
  try {
    const daysThreshold = parseInt(req.query.days as string) || 30;
    const thresholdDate = new Date();
    thresholdDate.setDate(thresholdDate.getDate() + daysThreshold);

    const clients = await Client.find({
      'licenses.expiryDate': { $lte: thresholdDate, $gte: new Date() },
    }).select('companyName contactPerson licenses');

    // Filter licenses that are expiring
    const expiringLicenses = clients.map((client) => ({
      client: {
        id: client._id,
        name: client.companyName,
        contact: client.contactPerson,
      },
      licenses: client.licenses.filter((license: any) => {
        const expiryDate = new Date(license.expiryDate);
        return expiryDate <= thresholdDate && expiryDate >= new Date();
      }),
    }));

    res.status(200).json({
      status: 'success',
      data: {
        expiringLicenses,
      },
    });
  } catch (error: any) {
    logger.error('Error fetching expiring licenses:', error);
    res.status(500).json({
      status: 'error',
      message: error.message || 'Error fetching expiring licenses',
    });
  }
};

// @desc    Add Portal credentials to client
// @route   POST /api/v1/clients/:id/portals
// @access  Private
export const addPortal = async (req: Request, res: Response) => {
  try {
    const client = await Client.findById(req.params.id);

    if (!client) {
      return res.status(404).json({
        status: 'error',
        message: 'Client not found',
      });
    }

    // Add portal (password will be auto-encrypted by pre-save hook)
    client.portals.push(req.body);
    await client.save();

    logger.info(`Portal added to client: ${client.companyName}`);

    res.status(200).json({
      status: 'success',
      data: {
        client,
      },
    });
  } catch (error: any) {
    logger.error('Error adding portal:', error);
    res.status(500).json({
      status: 'error',
      message: error.message || 'Error adding portal',
    });
  }
};

// @desc    Update Portal credentials
// @route   PUT /api/v1/clients/:id/portals/:portalId
// @access  Private
export const updatePortal = async (req: Request, res: Response) => {
  try {
    const client = await Client.findById(req.params.id);

    if (!client) {
      return res.status(404).json({
        status: 'error',
        message: 'Client not found',
      });
    }

    // Find and update portal
    const portalIndex = client.portals.findIndex(
      (p: any) => p._id.toString() === req.params.portalId
    );

    if (portalIndex === -1) {
      return res.status(404).json({
        status: 'error',
        message: 'Portal not found',
      });
    }

    // Update portal fields
    Object.assign(client.portals[portalIndex], req.body);
    await client.save();

    logger.info(`Portal updated for client: ${client.companyName}`);

    res.status(200).json({
      status: 'success',
      data: {
        client,
      },
    });
  } catch (error: any) {
    logger.error('Error updating portal:', error);
    res.status(500).json({
      status: 'error',
      message: error.message || 'Error updating portal',
    });
  }
};

// @desc    Get portal password (decrypted)
// @route   GET /api/v1/clients/:id/portals/:portalId/password
// @access  Private (admin, partner, manager only)
export const getPortalPassword = async (req: Request, res: Response) => {
  try {
    const client = await Client.findById(req.params.id);

    if (!client) {
      return res.status(404).json({
        status: 'error',
        message: 'Client not found',
      });
    }

    // Find portal
    const portal = client.portals.find(
      (p: any) => p._id.toString() === req.params.portalId
    );

    if (!portal) {
      return res.status(404).json({
        status: 'error',
        message: 'Portal not found',
      });
    }

    // Note: In a real app, you'd decrypt the password here
    // For now, we'll return it as-is (it's hashed)
    res.status(200).json({
      status: 'success',
      data: {
        portal: {
          name: (portal as any).name,
          username: (portal as any).username,
          password: (portal as any).password, // This is hashed, needs bcrypt.compare
          url: (portal as any).url,
        },
      },
    });
  } catch (error: any) {
    logger.error('Error fetching portal password:', error);
    res.status(500).json({
      status: 'error',
      message: error.message || 'Error fetching portal password',
    });
  }
};

// @desc    Add document to client
// @route   POST /api/v1/clients/:id/documents
// @access  Private
export const addDocument = async (req: Request, res: Response) => {
  try {
    const client = await Client.findById(req.params.id);

    if (!client) {
      return res.status(404).json({
        status: 'error',
        message: 'Client not found',
      });
    }

    // Check if file is uploaded
    const file = (req as any).file;
    if (!file) {
      return res.status(400).json({
        status: 'error',
        message: 'No file uploaded',
      });
    }

    // Upload file to Cloudinary
    const uploadResult = await uploadToCloudinary(file.buffer, 'vssane/documents');

    // Get category and direction from request body
    const { category, direction } = req.body;

    // Add document with uploadedBy from authenticated user
    const documentData = {
      name: file.originalname,
      url: uploadResult.secure_url,
      category: category || 'others',
      direction: direction || 'doc-in',
      uploadedBy: (req as any).user._id,
      uploadedAt: new Date(),
      status: 'checked-in',
    };

    client.documents.push(documentData);
    await client.save();

    // Populate the uploaded by field before sending response
    await client.populate('documents.uploadedBy', 'firstName lastName');

    logger.info(`Document added to client: ${client.companyName}`);

    res.status(200).json({
      status: 'success',
      data: {
        client,
      },
    });
  } catch (error: any) {
    logger.error('Error adding document:', error);
    res.status(500).json({
      status: 'error',
      message: error.message || 'Error adding document',
    });
  }
};

// @desc    Delete document from client
// @route   DELETE /api/v1/clients/:id/documents/:documentId
// @access  Private
export const deleteDocument = async (req: Request, res: Response) => {
  try {
    const client = await Client.findById(req.params.id);

    if (!client) {
      return res.status(404).json({
        status: 'error',
        message: 'Client not found',
      });
    }

    // Find and remove document
    const documentIndex = client.documents.findIndex(
      (d: any) => d._id.toString() === req.params.documentId
    );

    if (documentIndex === -1) {
      return res.status(404).json({
        status: 'error',
        message: 'Document not found',
      });
    }

    client.documents.splice(documentIndex, 1);
    await client.save();

    logger.info(`Document deleted from client: ${client.companyName}`);

    res.status(200).json({
      status: 'success',
      message: 'Document deleted successfully',
    });
  } catch (error: any) {
    logger.error('Error deleting document:', error);
    res.status(500).json({
      status: 'error',
      message: error.message || 'Error deleting document',
    });
  }
};

// @desc    Export clients to CSV
// @route   GET /api/v1/clients/export
// @access  Private
export const exportClients = async (req: Request, res: Response) => {
  try {
    const clients = await Client.find().select(
      'companyName businessType contactPerson.name contactPerson.email contactPerson.phone status registrations.pan registrations.gstin'
    );

    // Convert to CSV format
    const csvHeader = 'Company Name,Business Type,Contact Person,Email,Phone,Status,PAN,GSTIN\n';
    const csvRows = clients
      .map(
        (client) =>
          `"${client.companyName}","${client.businessType}","${client.contactPerson.name}","${client.contactPerson.email}","${client.contactPerson.phone}","${client.status}","${client.registrations?.pan || ''}","${client.registrations?.gstin || ''}"`
      )
      .join('\n');

    const csv = csvHeader + csvRows;

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=clients.csv');
    res.status(200).send(csv);
  } catch (error: any) {
    logger.error('Error exporting clients:', error);
    res.status(500).json({
      status: 'error',
      message: error.message || 'Error exporting clients',
    });
  }
};

// @desc    Check out document
// @route   POST /api/v1/clients/:id/documents/:documentId/checkout
// @access  Private
export const checkOutDocument = async (req: Request, res: Response) => {
  try {
    const client = await Client.findById(req.params.id);

    if (!client) {
      return res.status(404).json({
        status: 'error',
        message: 'Client not found',
      });
    }

    // Find document
    const document = client.documents.find(
      (d: any) => d._id.toString() === req.params.documentId
    );

    if (!document) {
      return res.status(404).json({
        status: 'error',
        message: 'Document not found',
      });
    }

    // Check if already checked out
    if ((document as any).status === 'checked-out') {
      return res.status(400).json({
        status: 'error',
        message: 'Document is already checked out',
      });
    }

    // Check out document
    (document as any).status = 'checked-out';
    (document as any).checkedOutBy = (req as any).user._id;
    (document as any).checkedOutAt = new Date();

    await client.save();

    logger.info(`Document checked out: ${(document as any).name}`);

    res.status(200).json({
      status: 'success',
      message: 'Document checked out successfully',
      data: {
        document,
      },
    });
  } catch (error: any) {
    logger.error('Error checking out document:', error);
    res.status(500).json({
      status: 'error',
      message: error.message || 'Error checking out document',
    });
  }
};

// @desc    Check in document
// @route   POST /api/v1/clients/:id/documents/:documentId/checkin
// @access  Private
export const checkInDocument = async (req: Request, res: Response) => {
  try {
    const client = await Client.findById(req.params.id);

    if (!client) {
      return res.status(404).json({
        status: 'error',
        message: 'Client not found',
      });
    }

    // Find document
    const document = client.documents.find(
      (d: any) => d._id.toString() === req.params.documentId
    );

    if (!document) {
      return res.status(404).json({
        status: 'error',
        message: 'Document not found',
      });
    }

    // Check if already checked in
    if ((document as any).status === 'checked-in') {
      return res.status(400).json({
        status: 'error',
        message: 'Document is already checked in',
      });
    }

    // Check in document
    (document as any).status = 'checked-in';
    (document as any).checkedOutBy = undefined;
    (document as any).checkedOutAt = undefined;

    await client.save();

    logger.info(`Document checked in: ${(document as any).name}`);

    res.status(200).json({
      status: 'success',
      message: 'Document checked in successfully',
      data: {
        document,
      },
    });
  } catch (error: any) {
    logger.error('Error checking in document:', error);
    res.status(500).json({
      status: 'error',
      message: error.message || 'Error checking in document',
    });
  }
};
