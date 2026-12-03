import { describe, it, expect, vi, beforeEach } from "vitest";
import { createGroup, updateGroup } from "../../src/modules/groups/groups.service.js";
import { GroupsRepository } from "../../src/modules/groups/groups.repository.js";

vi.mock("../../src/modules/groups/groups.repository.js", () => ({
  GroupsRepository: {
    findAll: vi.fn(),
    findById: vi.fn(),
    insert: vi.fn(),
    update: vi.fn(),
    deleteById: vi.fn(),
    resetClientsGroup: vi.fn(),
    renameClientsGroup: vi.fn(),
  },
}));

describe("Groups Service - 15 character limit TDD", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("fails when group name exceeds 15 characters on creation", async () => {
    const longName = "ThisGroupNameIsWayTooLong123";
    await expect(createGroup({ name: longName, description: "test" })).rejects.toThrow(
      "Group name cannot exceed 15 characters."
    );
    expect(GroupsRepository.insert).not.toHaveBeenCalled();
  });

  it("succeeds when group name is exactly 15 characters or less on creation", async () => {
    GroupsRepository.findById.mockResolvedValue({ id: "1", name: "ShortName" });
    GroupsRepository.insert.mockResolvedValue();

    const result = await createGroup({ name: "ShortName", description: "test" });
    expect(result.name).toBe("ShortName");
    expect(GroupsRepository.insert).toHaveBeenCalled();
  });

  it("fails when group name exceeds 15 characters on update", async () => {
    const longName = "AnotherWayTooLongName123";
    await expect(updateGroup("1", { name: longName, description: "test" })).rejects.toThrow(
      "Group name cannot exceed 15 characters."
    );
    expect(GroupsRepository.update).not.toHaveBeenCalled();
  });
});
