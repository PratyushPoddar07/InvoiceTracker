import mongoose from 'mongoose';

const RateItemSchema = new mongoose.Schema({
    role: { type: String, required: true }, // e.g., "Developer", "Tester"
    roleCode: {
        type: String,
        required: true,
        enum: ['v11', 'v12', 'v13', 'v14'],
        default: 'v11'
    }, // Role version code
    experienceRange: {
        type: String,
        required: true,
        enum: ['0-5', '5-10', '10+']
    },
    rate: { type: Number, required: true },
    unit: {
        type: String,
        enum: ['HOUR', 'DAY', 'FIXED', 'MONTHLY'],
        required: true
    },
    currency: { type: String, default: 'INR' }
}, { _id: false });

const RateCardSchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true },
    vendorId: { type: String, required: true },
    projectId: { type: String },  // Optional project-specific rate card
    pmUserIds: { type: [String], default: [] }, // PMs who can see this card (via projects with this vendorId)
    name: { type: String, required: true },
    rates: [RateItemSchema],
    effectiveFrom: { type: Date, required: true },
    effectiveTo: { type: Date },
    status: {
        type: String,
        enum: ['ACTIVE', 'EXPIRED', 'DRAFT'],
        default: 'ACTIVE'
    },
    createdBy: { type: String, required: true }, // Admin user ID
    notes: { type: String }
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

// Indexes for efficient queries
RateCardSchema.index({ vendorId: 1, status: 1 });
RateCardSchema.index({ projectId: 1 });
RateCardSchema.index({ effectiveFrom: 1, effectiveTo: 1 });
RateCardSchema.index({ pmUserIds: 1 }); // For efficient PM lookup

export default mongoose.models.RateCard || mongoose.model('RateCard', RateCardSchema);
