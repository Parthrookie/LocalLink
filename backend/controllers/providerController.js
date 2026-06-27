import Provider from "../models/Provider.js";

// export const registerProvider = async (req, res) => {
//   try {
//     const provider = await Provider.create({
//       ...req.body,
//       createdBy: req.user._id,
//     });

//     res.status(201).json(provider);
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// };
export const registerProvider = async (req, res) => {
  try {
     console.log("BODY:", req.body);
    console.log("FILES:", req.files);
    const profilePhoto =
      req.files?.profilePhoto?.[0]?.path || "";

    const shopPhoto =
      req.files?.shopPhoto?.[0]?.path || "";

    let skills = [];

    if (req.body.skills) {
      skills = JSON.parse(req.body.skills);
    }

    const provider = await Provider.create({
      ...req.body,
      skills,
      profilePhoto,
      shopPhoto,
      createdBy: req.user._id,
    });

    res.status(201).json(provider);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getProviders = async (req, res) => {
  try {
    const { category, location, search } = req.query;

    let query = {
      status: "approved",
    };

    if (category && category !== "All") {
      query.category = category;
    }

    if (location) {
      query.location = {
        $regex: location,
        $options: "i",
      };
    }

    if (search) {
      query.name = {
        $regex: search,
        $options: "i",
      };
    }

    const providers = await Provider.find(query);

    res.status(200).json(providers);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getAllProviders = async (req, res) => {
  try {
    const providers = await Provider.find();

    res.json(providers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const approveProvider = async (req, res) => {
  try {
    const provider = await Provider.findByIdAndUpdate(
      req.params.id,
      { status: "approved" },
      { new: true }
    );

    res.json(provider);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const rejectProvider = async (req, res) => {
  try {
    const provider = await Provider.findByIdAndUpdate(
      req.params.id,
      { status: "rejected" },
      { new: true }
    );

    res.json(provider);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getProviderById = async (req, res) => {
  try {
    const provider = await Provider.findById(req.params.id);

    if (!provider) {
      return res.status(404).json({
        message: "Provider not found",
      });
    }

    res.status(200).json(provider);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getMyProvider = async (req, res) => {
  try {
      const provider = await Provider.findOne({
      createdBy: req.user._id,
    });
   
    if (!provider) {
      return res.status(404).json({
        message: "Provider not found",
      });
    }

    res.json(provider);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const updateProvider = async (req, res) => {
  try {
    const provider = await Provider.findById(req.params.id);

    if (!provider) {
      return res.status(404).json({
        message: "Provider not found",
      });
    }

    if (
  provider.createdBy.toString() !==
  req.user._id.toString()
) {
  return res.status(403).json({
    message: "Not authorized to edit this provider",
  });
}
    provider.name =
      req.body.name || provider.name;

    provider.category =
      req.body.category || provider.category;

    provider.location =
      req.body.location || provider.location;

    provider.phone =
      req.body.phone || provider.phone;

    provider.email =
      req.body.email || provider.email;

    provider.experience =
      req.body.experience || provider.experience;

    provider.description =
      req.body.description ?? provider.description;

    provider.skills =
      req.body.skills ?? provider.skills;

    const updatedProvider =
      await provider.save();

    res.status(200).json(updatedProvider);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};
