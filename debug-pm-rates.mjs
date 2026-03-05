import mongoose from 'mongoose';
import RateCard from './models/RateCard.js';
import User from './models/User.js';
import Project from './models/Project.js';
import fs from 'fs';
import 'dotenv/config';

async function debug() {
    let log = '';
    const logger = (msg) => {
        console.log(msg);
        log += msg + '\n';
    };

    try {
        await mongoose.connect(process.env.MONGODB_URI);
        logger('--- DB CONNECTED ---');

        const users = await User.find({}).lean();

        const pm = users.find(u => u.name && u.name.toLowerCase().includes('pm-operations'));
        if (!pm) {
            logger('No PM matching "pm-operations" (case-insensitive) found');
        } else {
            logger(`\nTarget PM: ${JSON.stringify({ id: pm.id, name: pm.name, role: pm.role }, null, 2)}`);

            const projects = await Project.find({ assignedPMs: pm.id }).lean();
            logger(`Projects for this PM (${projects.length}): ${JSON.stringify(projects.map(p => ({ id: p.id, vendorIds: p.vendorIds })), null, 2)}`);

            const pmVendorIds = new Set();
            projects.forEach(p => p.vendorIds?.forEach(vid => pmVendorIds.add(vid)));
            logger(`Vendors accessible via projects: ${Array.from(pmVendorIds).join(', ')}`);

            const allRateCards = await RateCard.find({}).lean();
            logger(`\nAll Rate Cards in DB (Count: ${allRateCards.length}):`);
            allRateCards.forEach(r => {
                const inPMList = r.pmUserIds?.includes(pm.id);
                const vendorMatch = pmVendorIds.has(r.vendorId);
                const isActive = r.status === 'ACTIVE';
                const now = new Date();
                const dateValid = (!r.effectiveFrom || new Date(r.effectiveFrom) <= now) &&
                    (!r.effectiveTo || new Date(r.effectiveTo) >= now);

                logger(`- ID: ${r.id}`);
                logger(`  Name: ${r.name}`);
                logger(`  Vendor: ${r.vendorId}`);
                logger(`  Status: ${r.status} (Active: ${isActive})`);
                logger(`  Dates: ${r.effectiveFrom} to ${r.effectiveTo} (Valid: ${dateValid})`);
                logger(`  pmUserIds: ${JSON.stringify(r.pmUserIds)} (User In List: ${inPMList})`);
                logger(`  Vendor in PM Projects: ${vendorMatch}`);
                logger(`  FINAL ACCESS: ${isActive && dateValid && (inPMList || vendorMatch)}`);
            });
        }

        fs.writeFileSync('debug_results.txt', log);
        process.exit(0);
    } catch (err) {
        fs.writeFileSync('debug_results.txt', log + '\nERROR: ' + err.stack);
        process.exit(1);
    }
}

debug();
