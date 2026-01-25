using TaskManagement.Domain.Common;
using DomainTaskStatus = TaskManagement.Domain.Enums.TaskStatus;

namespace TaskManagement.Domain.Entities;

public class TaskItem : BaseEntity
{
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public Guid CategoryId { get; set; }
    public DomainTaskStatus Status { get; set; }
    public DateTime DueDate { get; set; }
    public byte[] RowVersion { get; set; } = Array.Empty<byte>();
    
    public Category Category { get; set; } = null!;
}
